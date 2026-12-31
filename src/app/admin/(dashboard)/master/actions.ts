"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin/auth";
import { requirePermission } from "@/lib/rbac/auth";
import {
  createItem,
  updateItem,
  deleteItem,
  setItemStatus,
  listItemUoms,
  upsertItemUom,
  deleteItemUom,
  createPrice,
  updatePrice,
  deletePrice,
  createSimple,
  updateSimple,
  deleteSimple,
  type ItemInput,
  type PriceInput,
} from "@/lib/master/data";
import type { ItemStatus } from "@/lib/master/types";

function revalidateMaster() {
  revalidatePath("/admin/master/items");
  revalidatePath("/admin/master/prices");
  revalidatePath("/admin/master/import-history");
}

type Result = { ok: boolean; error?: string; id?: string };

async function guard<T>(fn: (actor: string) => Promise<T>, permission?: string): Promise<Result> {
  try {
    const user = await requireAdminUser();
    if (permission) {
      const { hasPermission } = await import("@/lib/rbac/auth");
      const authUser = await (await import("@/lib/rbac/auth")).getCurrentUserWithRBAC();
      if (!authUser || !hasPermission(authUser, permission)) {
        return { ok: false, error: "Forbidden: insufficient permission" };
      }
    }
    const data = await fn(user.email);
    revalidateMaster();
    return { ok: true, id: data as string };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Operation failed" };
  }
}

/* items */
export async function saveItemAction(input: ItemInput, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) {
      await updateItem(id, input, actor);
      return id;
    }
    return createItem(input, actor);
  }, id ? "items.update" : "items.create");
}

export async function deleteItemAction(id: string): Promise<Result> {
  return guard(async (actor) => {
    await deleteItem(id, actor);
    return id;
  });
}

export async function getItemUomsAction(itemId: string): Promise<{ ok: boolean; rows?: import("@/lib/master/types").ItemUom[]; error?: string }> {
  try {
    await requireAdminUser();
    const rows = await listItemUoms(itemId);
    return { ok: true, rows };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Failed to load UOMs" };
  }
}

export async function setItemStatusAction(id: string, status: ItemStatus): Promise<Result> {
  return guard(async (actor) => {
    await setItemStatus(id, status, actor);
    return id;
  });
}

/* item uoms */
export async function saveItemUomAction(input: Omit<import("@/lib/master/types").ItemUom, "id">): Promise<Result> {
  return guard(async (actor) => {
    await upsertItemUom(input, actor);
    return input.item_id;
  });
}

export async function deleteItemUomAction(id: string): Promise<Result> {
  return guard(async (actor) => {
    await deleteItemUom(id, actor);
    return id;
  });
}

/* prices */
export async function savePriceAction(input: PriceInput, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) {
      await updatePrice(id, input, actor);
      return id;
    }
    return createPrice(input, actor);
  }, "prices.propose");
}

export async function deletePriceAction(id: string): Promise<Result> {
  return guard(async (actor) => {
    await deletePrice(id, actor);
    return id;
  });
}

/* simple masters */
export async function saveSupplierAction(input: Record<string, unknown>, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) { await updateSimple("suppliers", id, input, "supplier", actor); return id; }
    return createSimple("suppliers", input, "supplier", actor);
  });
}
export async function deleteSupplierAction(id: string): Promise<Result> {
  return guard(async (actor) => { await deleteSimple("suppliers", id, "supplier", actor); return id; });
}

export async function saveSubgroupAction(input: Record<string, unknown>, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) { await updateSimple("item_subgroups", id, input, "subgroup", actor); return id; }
    return createSimple("item_subgroups", input, "subgroup", actor);
  });
}
export async function deleteSubgroupAction(id: string): Promise<Result> {
  return guard(async (actor) => { await deleteSimple("item_subgroups", id, "subgroup", actor); return id; });
}

export async function saveUomAction(input: Record<string, unknown>, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) { await updateSimple("uoms", id, input, "uom", actor); return id; }
    return createSimple("uoms", input, "uom", actor);
  });
}
export async function deleteUomAction(id: string): Promise<Result> {
  return guard(async (actor) => { await deleteSimple("uoms", id, "uom", actor); return id; });
}

export async function saveTaxCodeAction(input: Record<string, unknown>, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) { await updateSimple("tax_codes", id, input, "tax_code", actor); return id; }
    return createSimple("tax_codes", input, "tax_code", actor);
  });
}
export async function deleteTaxCodeAction(id: string): Promise<Result> {
  return guard(async (actor) => { await deleteSimple("tax_codes", id, "tax_code", actor); return id; });
}

export async function savePriceListAction(input: Record<string, unknown>, id?: string): Promise<Result> {
  return guard(async (actor) => {
    if (id) { await updateSimple("price_lists", id, input, "price_list", actor); return id; }
    return createSimple("price_lists", input, "price_list", actor);
  }, "prices.propose");
}
export async function deletePriceListAction(id: string): Promise<Result> {
  return guard(async (actor) => { await deleteSimple("price_lists", id, "price_list", actor); return id; });
}