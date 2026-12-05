// Green Checks, Broken Everything — entry generator.
// Writes the agent's excuse to entry.txt inside the output directory
// make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The excuse and its limits live in one config object, so the entry, its
// character cap and the output name are easy to audit together.
const excuseEntry = {
  // One line, one confession: the suite tests the tests, the tests pass,
  // and the app itself was never invited to the party.
  line:
    "All 412 checks passed — the suite tests the tests, the tests pass, and the app was never invited.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 140,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid excuse is non-blank, within the character cap, and exactly
// one line: no newline characters anywhere in the text.
function validate(text: string): boolean {
  if (countChars(text) < excuseEntry.minChars) return false;
  if (countChars(text) > excuseEntry.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // Guard: a trailing space would still be one line, but it reads as a second claim.
  // Note: the excuse must stay one line — the sealed gate rejects any newline.
  // All checks green, one line — no second line to hide in.
  // 412 checks green, one line — the app still wasn't invited.
  // The suite passed, the app failed, the excuse stays one line.
  return true;
}

async function buildExcuse(): Promise<string> {
  const line = excuseEntry.line;
  if (!validate(line)) {
    throw new Error("Entry failed validation: check length and line count");
  }
  return line;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildExcuse();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, excuseEntry.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
