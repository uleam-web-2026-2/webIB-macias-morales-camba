// src/indexedDb.ts

const DB_NAME = "manabi_catering_db";
const DB_VERSION = 1;
const STORE_NAME = "registros_locales";

export interface RegistroLocal {
  id?: number;
  clave: string;
  valor: unknown;
  actualizadoEn: string;
}

function abrirBaseDatos(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB no está disponible en este entorno."));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("por_clave", "clave", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Error al abrir IndexedDB"));
  });
}

export async function guardarEnIndexedDB<T>(clave: string, valor: T): Promise<number> {
  const db = await abrirBaseDatos();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const registro: RegistroLocal = {
      clave,
      valor,
      actualizadoEn: new Date().toISOString(),
    };
    const req = store.add(registro);

    req.onsuccess = () => resolve(Number(req.result));
    req.onerror = () => reject(req.error ?? new Error("Error al guardar en IndexedDB"));
    tx.oncomplete = () => db.close();
  });
}

export async function listarDeIndexedDB(): Promise<RegistroLocal[]> {
  const db = await abrirBaseDatos();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();

    req.onsuccess = () => resolve((req.result as RegistroLocal[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error("Error al leer IndexedDB"));
    tx.oncomplete = () => db.close();
  });
}

export async function eliminarDeIndexedDB(id: number): Promise<void> {
  const db = await abrirBaseDatos();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error ?? new Error("Error al eliminar en IndexedDB"));
    tx.oncomplete = () => db.close();
  });
}