import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import {
  PIECE_THEMES,
  PIECE_THEME_KEY,
  parsePieceTheme,
  readPieceTheme,
  savePieceTheme,
} from "../src/game/pieceThemes";
const keys = [..."wb"].flatMap((c) => [..."KQRBNP"].map((p) => c + p)).sort();
const file = (name: string) =>
  readFileSync(new URL(`../src/assets/pieces/sets/${name}`, import.meta.url), "utf8");

test("catalog has seven distinct choices with explicit commercial alternatives", () => {
  assert.equal(PIECE_THEMES.length, 7);
  assert.equal(new Set(PIECE_THEMES.map((t) => t.id)).size, 7);
  assert.equal(parsePieceTheme("california"), "chessnut");
  assert.equal(parsePieceTheme("alpha"), "chessnut");
  assert.ok(PIECE_THEMES.find((t) => t.id === "angular")!.label.includes("alternativa"));
  assert.ok(PIECE_THEMES.find((t) => t.id === "costa")!.label.includes("alternativa"));
  for (const t of PIECE_THEMES) {
    assert.ok(t.author);
    assert.ok(t.license);
    assert.equal(parsePieceTheme(t.id), t.id);
  }
});
test("invalid preferences always fall back safely", () => {
  for (const x of [null, undefined, "", {}, "__proto__", "ALPHA", "no-existe"])
    assert.equal(parsePieceTheme(x), "chessnut");
});
test("preference persists independently from the saved game and handles blocked storage", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const data = new Map<string, string>();
  try {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (k: string) => data.get(k) ?? null,
        setItem: (k: string, v: string) => data.set(k, v),
      },
    });
    assert.equal(readPieceTheme(), "chessnut");
    assert.ok(savePieceTheme("fantasy"));
    assert.equal(data.get(PIECE_THEME_KEY), "fantasy");
    assert.equal(readPieceTheme(), "fantasy");
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new Error("blocked");
      },
    });
    assert.equal(readPieceTheme(), "chessnut");
    assert.equal(savePieceTheme("merida"), false);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete (globalThis as { localStorage?: unknown }).localStorage;
  }
});
test("each new set contains exactly twelve complete local images with no script or remote dependencies", () => {
  for (const theme of PIECE_THEMES.filter((t) => t.id !== "chessnut")) {
    const pieces = JSON.parse(file(`${theme.id}.json`)) as Record<string, string>;
    assert.deepEqual(Object.keys(pieces).sort(), keys);
    for (const image of Object.values(pieces)) {
      if (theme.id === "staunton") {
        assert.ok(image.startsWith("data:image/png;base64,"));
        assert.equal(Buffer.from(image.split(",")[1]!, "base64").subarray(1, 4).toString(), "PNG");
      } else {
        assert.ok(image.startsWith("<svg"));
        assert.ok(image.endsWith("</svg>"));
        assert.ok(!/<script|onload=|onerror=|(?:href|url)\s*=\s*["']https?:/i.test(image));
      }
    }
  }
});
test("third-party image containers preserve every original byte and ship license texts", () => {
  const sources = JSON.parse(file("SOURCES.json")) as { files: Record<string, { sha256: string }> };
  for (const [key, source] of Object.entries(sources.files)) {
    const [theme, name] = key.split("/");
    const image = JSON.parse(file(`${theme}.json`))[name!];
    const bytes =
      theme === "staunton" ? Buffer.from(image.split(",")[1], "base64") : Buffer.from(image);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), source.sha256);
  }
  assert.ok(file("GPL-2.0.txt").includes("GENERAL PUBLIC LICENSE"));
  assert.ok(file("MIT-Fantasy.txt").includes("Maurizio Monge"));
  assert.ok(file("MIT-Staunton.txt").includes("clarkerubber"));
  assert.ok(file("MIT-Originals.txt").includes("MIT License"));
});
