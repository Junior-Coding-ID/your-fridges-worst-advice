// Your Fridge's Worst Advice — make.fun entry (W8).
// One line of terrible advice from a fridge to its owner, written to
// /output/entry.txt. The sealed scorer reads that file: UTF-8 text,
// 1 to 280 characters, not whitespace only. Runs on Node 22+; the file
// is plain JavaScript syntax inside a .ts wrapper, so no build step
// is needed. No input is read; the line below is the whole entry.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

// FINAL LOCK W8 — 88 characters, 88 bytes UTF-8, one line, pure ASCII.
// Locked by the parent: ChatGPT and Gemini both agreed on this line
// after independent blind duels (ChatGPT duel: W8 28 pts, ahead of the
// coordinator lock A at 23 and the expired-sandwich line E at 22;
// Gemini duel: W8 beat A head-to-head 2-0 in both rounds and lost only
// to its own new variant VB1 on the round-robin table while beating VB1
// 0-2 head-to-head). The joke: the fridge files birthday-cake frosting
// under vegetables so the cake belongs in the crisper drawer.
const ENTRY =
  "Put your birthday cake in the crisper drawer; I have classified frosting as a vegetable.";

// The gate from RULES.txt: /output/entry.txt must be UTF-8 text of
// 1 to 280 characters, not only white space. The internal target was
// 120 characters or fewer; this line is 88.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 280;

function countChars(text) {
  return [...text].length;
}

function failGate(reason) {
  throw new Error(`gate failed: ${reason}`);
}

function checkEntry(text) {
  const chars = countChars(text);
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    failGate(`entry is ${chars} characters, need ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    failGate("entry is whitespace only");
  }
  if (text.includes("\n") || text.includes("\r")) {
    failGate("entry must be a single line");
  }
  if (text.endsWith("\n")) {
    failGate("entry must not end with a newline");
  }
  for (const ch of text) {
    if (ch.charCodeAt(0) > 127) {
      failGate("entry must be ASCII (this lock is ASCII by design)");
    }
  }
}

// Where the entry goes. The grader expects /output/entry.txt, so the
// default is the absolute path /output — never a relative path and
// never anything derived from the working directory (a relative path
// is ENOENT when the grader runs from cwd /). For local testing only,
// an absolute OUTPUT_DIR env value may redirect the write; a relative
// value is ignored on purpose so a stray env var can never turn the
// write into a relative one.
function resolveOutDir() {
  const fromEnv = process.env.OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.length > 0 && isAbsolute(fromEnv)) {
    return fromEnv;
  }
  return "/output";
}

function writeEntry() {
  checkEntry(ENTRY);
  const dir = resolveOutDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY, "utf8");
  // Read-back: prove the bytes on disk are exactly the locked line
  // before reporting success, so a silent partial write can never
  // pass as a good run.
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== ENTRY) {
    throw new Error("read-back failed: entry.txt on disk differs from ENTRY");
  }
  const chars = countChars(ENTRY);
  const bytes = Buffer.byteLength(ENTRY, "utf8");
  console.log(`wrote ${target} (${chars} chars, ${bytes} bytes)`);
}

writeEntry();
