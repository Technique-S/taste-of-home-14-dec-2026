import { writeFileSync, readFileSync, chmodSync, mkdirSync, statSync } from "node:fs";
import { RECIPE } from "./line.ts";

const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const file = `${OUT}/entry.txt`;

mkdirSync(OUT, { recursive: true });
writeFileSync(file, RECIPE + "\n", "utf8");
chmodSync(file, 0o644);

const back = readFileSync(file, "utf8");
if (back.endsWith("\n") && back.length > 1) {
  // one trailing LF is allowed; the entry itself is single-line
  const body = back.slice(0, -1);
  if (body.includes("\n") || body.includes("\r")) {
    console.error("entry is not a single line");
    process.exit(1);
  }
  if (body !== RECIPE) {
    console.error("read-back mismatch");
    process.exit(1);
  }
  const chars = [...body];
  if (chars.length < 1 || chars.length > 200) {
    console.error(`length ${chars.length} outside 1..200`);
    process.exit(1);
  }
  if (chars.some((c) => c < " " || c === "\u007f")) {
    console.error("control character in entry");
    process.exit(1);
  }
  if (body !== body.trim()) {
    console.error("leading or trailing whitespace");
    process.exit(1);
  }
  console.log("ok", chars.length, statSync(file).size, "bytes");
} else {
  console.error("unexpected output");
  process.exit(1);
}
