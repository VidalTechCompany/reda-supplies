import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminUser } from "@/lib/admin/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { detectFileType, parseWorkbook } from "@/lib/master/import/parse";

const MAX_BYTES = 10 * 1024 * 1024;

async function requireStaff() {
  const user = await getAdminUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) return null;
  return user;
}

export async function POST(request: Request) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 403 });

  try {
    const form = await request.formData();
    const action = String(form.get("action") ?? "parse");

    if (action === "commit") {
      const batchId = String(form.get("batchId") ?? "");
      if (!batchId) return NextResponse.json({ error: "Missing batch" }, { status: 400 });

      const supabase = await createServerSupabaseClient();
      const { data: rows } = await supabase
        .from("item_import_rows")
        .select("raw_data")
        .eq("batch_id", batchId)
        .eq("status", "valid");

      const payload = (rows ?? []).map((r) => r.raw_data);
      const { data: counts, error } = await supabase.rpc("commit_price_import", {
        p_batch_id: batchId,
        p_rows: payload,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      await supabase.from("audit_logs").insert({
        action: "price.import.commit",
        entity: "item_import_batches",
        entity_id: batchId,
        actor: user.email,
        details: { counts },
      });

      await revalidateTag("master", { expire: 0 });

      return NextResponse.json({ ok: true, counts });
    }

    // action === "parse"
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 10MB limit" }, { status: 400 });
    }

    const fileType = detectFileType(file.name, file.type);
    const buffer = Buffer.from(await file.arrayBuffer());
    const sheets = parseWorkbook(buffer, fileType);
    if (sheets.length === 0) {
      return NextResponse.json({ error: "No data rows found in the file" }, { status: 400 });
    }

    const requestedSheet = String(form.get("sheetName") ?? "");
    const sheet = sheets.find((s) => s.name === requestedSheet) ?? sheets[0];

    const supabase = await createServerSupabaseClient();

    // Validate: every row must resolve item_no+uom_code to an item_uom and price_list_code to a price_list.
    const errors: { row: number; itemNo: string; column: string; value: string; message: string }[] = [];
    const resolved: Record<string, unknown>[] = [];

    for (let i = 0; i < sheet.rows.length; i++) {
      const row = sheet.rows[i];
      const rowNumber = i + 2;
      const itemNo = String(row.ItemNo ?? "").trim();
      const uomCode = String(row.UOM ?? "").trim();
      const priceListCode = String(row.PriceList ?? "").trim();
      const sellingPrice = String(row.SellingPrice ?? "").trim();

      if (!itemNo) {
        errors.push({ row: rowNumber, itemNo: "—", column: "ItemNo", value: "", message: "ItemNo is required" });
        continue;
      }
      if (!uomCode) {
        errors.push({ row: rowNumber, itemNo, column: "UOM", value: "", message: "UOM is required" });
        continue;
      }
      if (!priceListCode) {
        errors.push({ row: rowNumber, itemNo, column: "PriceList", value: "", message: "PriceList is required" });
        continue;
      }
      if (!sellingPrice) {
        errors.push({ row: rowNumber, itemNo, column: "SellingPrice", value: "", message: "SellingPrice is required" });
        continue;
      }

      // Resolve item_uom_id
      const { data: uomRows } = await supabase
        .from("item_uoms")
        .select("id, items!inner(item_no), uoms!inner(code)")
        .eq("items.item_no", itemNo)
        .eq("uoms.code", uomCode)
        .single();
      if (!uomRows) {
        errors.push({ row: rowNumber, itemNo, column: "ItemNo/UOM", value: `${itemNo} · ${uomCode}`, message: "Item UOM not found" });
        continue;
      }
      const itemUomId = (uomRows as { id: string }).id;

      // Resolve price_list_id
      const { data: listRows } = await supabase
        .from("price_lists")
        .select("id")
        .eq("code", priceListCode)
        .single();
      if (!listRows) {
        errors.push({ row: rowNumber, itemNo, column: "PriceList", value: priceListCode, message: "Price list not found" });
        continue;
      }
      const priceListId = (listRows as { id: string }).id;

      // Resolve tax_code_id (default to '0')
      const taxCodeCode = String(row.TaxCode ?? "0").trim() || "0";
      const { data: taxRows } = await supabase
        .from("tax_codes")
        .select("id")
        .eq("code", taxCodeCode)
        .single();
      const taxCodeId = taxRows ? (taxRows as { id: string }).id : null;

      const effectiveDate = String(row.EffectiveDate ?? new Date().toISOString().slice(0, 10)).trim();
      const expiryDate = String(row.ExpiryDate ?? "").trim() || null;
      const status = String(row.Status ?? "active").trim() || "active";
      const currency = String(row.Currency ?? "KES").trim() || "KES";

      resolved.push({
        item_no: itemNo,
        uom_code: uomCode,
        price_list_code: priceListCode,
        selling_price: sellingPrice,
        purchasing_cost: String(row.PurchasingCost ?? "").trim() || null,
        avg_cost: String(row.AVGCost ?? "").trim() || null,
        effective_date: effectiveDate,
        expiry_date: expiryDate,
        status,
        currency,
        trade_price_code: String(row.TradePriceCode ?? "").trim() || null,
        tax_code_code: taxCodeCode,
        item_uom_id: itemUomId,
        price_list_id: priceListId,
        tax_code_id: taxCodeId,
      });
    }

    const stats = { total: sheet.rows.length, valid: resolved.length, invalid: errors.length };

    const { data: batch, error: batchError } = await supabase
      .from("item_import_batches")
      .insert({
        filename: file.name,
        file_type: fileType,
        mode: "upsert",
        status: "staged",
        total_rows: stats.total,
        error_report: errors,
        created_by: user.id,
      })
      .select("id")
      .single();
    if (batchError) return NextResponse.json({ error: batchError.message }, { status: 400 });

    const rowInserts = resolved.map((r, index) => ({
      batch_id: batch.id,
      row_number: index + 2,
      item_no: r.item_no as string,
      raw_data: r,
      status: "valid",
      errors: [],
    }));
    const errorRows = errors.map((e) => ({
      batch_id: batch.id,
      row_number: e.row,
      item_no: e.itemNo,
      raw_data: {},
      status: "invalid",
      errors: [{ column: e.column, value: e.value, message: e.message }],
    }));
    if (rowInserts.length || errorRows.length) {
      await supabase.from("item_import_rows").insert([...rowInserts, ...errorRows]);
    }

    return NextResponse.json({
      ok: true,
      batchId: batch.id,
      sheets: sheets.map((s) => ({ name: s.name, rowCount: s.rows.length })),
      sheetName: sheet.name,
      headers: sheet.headers,
      stats,
      errors: errors.slice(0, 200),
      preview: resolved.slice(0, 25),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
