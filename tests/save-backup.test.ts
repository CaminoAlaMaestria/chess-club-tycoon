import { test } from "node:test";
import assert from "node:assert/strict";
import { ensureSaveBackup, SAVE_KEY, saveErrorMessage } from "../src/game/saveBackup";
function storage(max = 10000) {
  const values = new Map<string, string>();
  return {
    values,
    get length() {
      return values.size;
    },
    key: (i: number) => [...values.keys()][i] ?? null,
    getItem: (k: string) => values.get(k) ?? null,
    setItem(k: string, v: string) {
      const size =
        [...values].filter(([x]) => x !== k).reduce((sum, [k, v]) => sum + k.length + v.length, 0) +
        k.length +
        v.length;
      if (size > max) throw new DOMException("full", "QuotaExceededError");
      values.set(k, v);
    },
  };
}
test("v2 to v4 writes one exact backup and is idempotent", () => {
  const s = storage();
  s.setItem(SAVE_KEY, "original");
  const k = ensureSaveBackup(s, "original", 2, 4);
  assert.equal(k, SAVE_KEY + "-backup-before-v3");
  assert.equal(s.length, 2);
  ensureSaveBackup(s, "original", 2, 4);
  assert.equal(s.length, 2);
  assert.equal(s.getItem(SAVE_KEY), "original");
});
test("reuses exact snapshot without needing extra quota; historical distinct copies remain", () => {
  const s = storage(400);
  s.setItem(SAVE_KEY, "x".repeat(70));
  s.setItem(SAVE_KEY + "-backup-before-v2", "old");
  s.setItem(SAVE_KEY + "-backup-before-v3", "x".repeat(70));
  const before = JSON.stringify([...s.values]);
  assert.equal(ensureSaveBackup(s, "x".repeat(70), 2, 4), SAVE_KEY + "-backup-before-v3");
  assert.equal(JSON.stringify([...s.values]), before);
});
test("different existing backup is never overwritten or mistaken for current snapshot", () => {
  const s = storage();
  s.setItem(SAVE_KEY + "-backup-before-v4", "old");
  const k = ensureSaveBackup(s, "new", 3, 4);
  assert.equal(k, SAVE_KEY + "-backup-before-v4-1");
  assert.equal(s.getItem(SAVE_KEY + "-backup-before-v4"), "old");
  assert.equal(s.getItem(k!), "new");
});
test("genuine quota failure keeps main and all old copies byte-for-byte", () => {
  const s = storage(200);
  s.setItem(SAVE_KEY, "x".repeat(60));
  s.setItem(SAVE_KEY + "-backup-before-v2", "old");
  const before = JSON.stringify([...s.values]);
  assert.throws(() => ensureSaveBackup(s, "x".repeat(60), 2, 4), { name: "QuotaExceededError" });
  assert.equal(JSON.stringify([...s.values]), before);
});
test("future/current versions do not write backup; errors distinguish quota from migration", () => {
  const s = storage();
  assert.equal(ensureSaveBackup(s, "raw", 4, 4), null);
  assert.equal(s.length, 0);
  assert.match(
    saveErrorMessage(new DOMException("full", "QuotaExceededError"), "load"),
    /navegador está lleno/,
  );
  assert.match(saveErrorMessage(new Error("broken"), "load"), /migrar/);
  assert.doesNotMatch(saveErrorMessage(new Error("broken"), "load"), /lleno/);
});
