import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getAdminUser } from "@/lib/admin/auth";

const PRICE_COLUMNS = [
  "ItemNo", "UOM", "PriceList", "SellingPrice", "PurchasingCost",
  "AVGCost", "EffectiveDate", "ExpiryDate", "Status", "Currency",
  "TradePriceCode", "TaxCode",
];

export async function GET() {
  const user = await getAdminUser();
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 403 });
  }

  const example = {
    ItemNo: "ITM0001",
    UOM: "PCs",
    PriceList: "RETAIL",
    SellingPrice: 150,
    PurchasingCost: 90,
    AVGCost: 95,
    EffectiveDate: "2027-01-01",
    ExpiryDate: "",
    Status: "active",
    Currency: "KES",
    TradePriceCode: "",
    TaxCode: "0",
  };

  const worksheet = XLSX.utils.json_to_sheet([example], { header: PRICE_COLUMNS });
  worksheet["!cols"] = PRICE_COLUMNS.map(() => ({ wch: 22 }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Prices");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="Reda-Price-List-Template.xlsx"',
    },
  });
}
