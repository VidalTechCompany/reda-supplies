/**
 * Local, consent-based draft storage for offline enquiries.
 * Drafts live in IndexedDB on the customer's device only and are deleted
 * after a successful transmission. Nothing here is ever cached by the
 * service worker or sent anywhere without an explicit submit.
 */

const DB_NAME = "reda-offline";
const DB_VERSION = 1;
const STORE = "enquiry-drafts";

export interface EnquiryDraft {
  id: string;
  savedAt: number;
  kind: "enquiry" | "quote";
  values: Record<string, string>;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);

  return new Promise((resolve) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

export async function saveEnquiryDraft(draft: Omit<EnquiryDraft, "id" | "savedAt">): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;

  return new Promise((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    const record: EnquiryDraft = { ...draft, id: draft.kind, savedAt: Date.now() };
    tx.objectStore(STORE).put(record);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

export async function getEnquiryDraft(kind: EnquiryDraft["kind"]): Promise<EnquiryDraft | null> {
  const db = await openDatabase();
  if (!db) return null;

  return new Promise((resolve) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).get(kind);
    request.onsuccess = () => resolve((request.result as EnquiryDraft) ?? null);
    request.onerror = () => resolve(null);
  });
}

export async function clearEnquiryDraft(kind: EnquiryDraft["kind"]): Promise<void> {
  const db = await openDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(kind);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}