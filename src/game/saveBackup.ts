export const SAVE_KEY = "interclubs-manager-26";
const PREFIX = `${SAVE_KEY}-backup-before-v`;
type SaveStorage = Pick<Storage, "length" | "key" | "getItem" | "setItem">;

/** Preserve the exact raw save once, reusing an identical pre-existing snapshot.
 * Never remove a key, overwrite an older backup or assume an unrelated backup is sufficient.
 * A failed atomic setItem leaves the current save untouched and propagates the error.
 */
export function ensureSaveBackup(
  storage: SaveStorage,
  raw: string,
  from: number,
  to: number,
): string | null {
  if (from >= to) return null;
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(PREFIX) && storage.getItem(key) === raw) return key;
  }
  // One snapshot is enough even when upgrading across several versions.
  const version = from < 2 ? 2 : from < 3 ? 3 : to;
  const base = `${PREFIX}${version}`;
  let key = base;
  let suffix = 1;
  while (storage.getItem(key) !== null) key = `${base}-${suffix++}`;
  storage.setItem(key, raw);
  if (storage.getItem(key) !== raw)
    throw new Error("No se ha podido verificar la copia de seguridad.");
  return key;
}
export function saveErrorMessage(error: unknown, action: "load" | "save"): string {
  const name = error && typeof error === "object" && "name" in error ? String(error.name) : "";
  const detail = error instanceof Error ? error.message : "";
  if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED")
    return "El almacenamiento local del navegador está lleno. No es necesariamente falta de espacio en el teléfono. No se ha podido guardar la partida o su copia de seguridad. Descarga el guardado actual y las copias antes de hacer cambios; no borres los datos de la aplicación.";
  if (name === "SecurityError")
    return "El navegador ha bloqueado el almacenamiento de este sitio. Revisa sus permisos sin borrar los datos guardados.";
  if (action === "save")
    return "No se ha podido guardar la partida. Descarga el estado actual antes de cerrar esta página; el último guardado persistido puede ser anterior.";
  if (detail.includes("versión posterior"))
    return detail + " Actualiza la aplicación antes de abrirlo.";
  return "No se ha podido cargar o migrar la partida. El guardado original no se ha sobrescrito. Descarga el guardado actual para revisarlo; no inicies una partida nueva.";
}
export function downloadSave(raw: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
