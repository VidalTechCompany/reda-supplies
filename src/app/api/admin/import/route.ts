import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getAdminUser } from "@/lib/admin/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { detectFileType, parseWorkbook, autoMap } from "@/lib/master/import/parse";
import { validateAndResolve } from "@/lib/master/import/resolve";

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
      const mode = String(form.get("mode") ?? "upsert");
      const priceListId = String(form.get("priceListId") ?? "");
      if (!batchId) return NextResponse.json({ error: "Missing batch" }, { status: 400 });
      if (!["create", "update", "upsert"].includes(mode)) {
        return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
      }

      const supabase = await createServerSupabaseClient();
      const { data: rows } = await supabase
        .from("item_import_rows")
        .select("raw_data")
        .eq("batch_id", batchId)
        .eq("status", "valid");

      const payload = (rows ?? []).map((r) => r.raw_data);
      const { data: counts, error } = await supabase.rpc("commit_item_import", {
        p_batch_id: batchId,
        p_price_list_id: priceListId || null,
        p_rows: payload,
        p_mode: mode,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      await supabase.from("audit_logs").insert({
        action: "import.commit",
        entity: "item_import_batches",
        entity_id: batchId,
        actor: user.email,
        details: { mode, counts },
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
    let mapping = autoMap(sheet.headers);
    const mappingOverride = form.get("mapping");
    if (typeof mappingOverride === "string" && mappingOverride.trim()) {
      try {
        mapping = { ...mapping, ...(JSON.parse(mappingOverride) as Record<string, string>) };
      } catch {
        // ignore malformed mapping, fall back to auto
      }
    }

    const supabase = await createServerSupabaseClient();
    const result = await validateAndResolve(supabase, sheet.rows, mapping, "upsert");

    const { data: batch, error: batchError } = await supabase
      .from("item_import_batches")
      .insert({
        filename: file.name,
        file_type: fileType,
        mode: "upsert",
        status: "staged",
        total_rows: result.stats.total,
        error_report: result.errors,
        created_by: user.id,
      })
      .select("id")
      .single();
    if (batchError) return NextResponse.json({ error: batchError.message }, { status: 400 });

    const rowInserts = result.resolved.map((resolved, index) => ({
      batch_id: batch.id,
      row_number: index + 2,
      item_no: resolved.item_no,
      raw_data: resolved,
      status: "valid",
      errors: [],
    }));
    const errorRows = result.errors.map((e, index) => ({
      batch_id: batch.id,
      row_number: e.row || index + 2,
      item_no: e.itemNo || null,
      raw_data: {},
      status: "invalid",
      errors: [e],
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
      mapping,
      stats: result.stats,
      errors: result.errors.slice(0, 200),
      preview: result.resolved.slice(0, 25),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Import failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}