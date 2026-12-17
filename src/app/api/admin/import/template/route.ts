import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getAdminUser } from "@/lib/admin/auth";
import { BUSINESS_COLUMNS } from "@/lib/master/import/parse";

export async function GET() {
  const user = await getAdminUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 403 });
  }

  const example = {
    ItemNo: "ITM0001",
    ItemDescription: "SAMPLE SEEDLING (example)",
    PackSize: 1,
    UOM: "PCs",
    UnitsPerPack: 1,
    PurchasingCost: 0,
    AVGCost: 0,
    TaxCode: "0",
    TradePrice: "S004",
    SuppName: "REDA SUPPLIER",
    Status: 2,
    SubGroup: "FINISHED GOODS",
    ItemType: "StockItem",
    HSCode: "",
  };

  const worksheet = XLSX.utils.json_to_sheet([example], { header: [...BUSINESS_COLUMNS] });
  worksheet["!cols"] = [...BUSINESS_COLUMNS].map(() => ({ wch: 22 }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Items");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="Reda-Item-Master-Template.xlsx"',
    },
  });
}