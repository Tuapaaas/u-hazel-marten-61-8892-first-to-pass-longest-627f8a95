// Longest palindromic substring length per line.
// Input: printable ASCII, LF-terminated lines (empty line = 0).
// Grader: reads the only file /input/<id>.in, writes /output/<id>.out.
// Manacher's algorithm (odd + even radii separately, so no sentinel
// characters are needed and ^ # $ in the input are ordinary bytes).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

function longestPalindrome(buf: Buffer, start: number, n: number): number {
  if (n === 0) return 0;
  if (n === 1) return 1;
  let best = 1;
  // Odd-length palindromes: d1[i] = radius count, length = 2*d1[i]-1.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }
  if (best === n) return best;
  // Even-length palindromes: d2[i] = radius, length = 2*d2[i].
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) {
      best = len;
      if (best === n) return best;
    }
    if (i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }
  return best;
}

function solve(data: Buffer): string {
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      answers.push(String(longestPalindrome(data, lineStart, i - lineStart)));
      lineStart = i + 1;
    }
  }
  // Nothing after the last LF is a line; a trailing piece without LF
  // (not expected per spec) is ignored to match the pinned format.
  return answers.length ? answers.join("\n") + "\n" : "";
}

function main(): void {
  const inputDir = process.env.INPUT_DIR || "/input";
  const outputDir = process.env.OUTPUT_DIR || "/output";
  if (existsSync(inputDir)) {
    const files = readdirSync(inputDir).filter((f) => f.endsWith(".in"));
    if (files.length > 0) {
      mkdirSync(outputDir, { recursive: true });
      for (const file of files) {
        const data = readFileSync(join(inputDir, file));
        const outName = file.slice(0, -3) + ".out";
        writeFileSync(join(outputDir, outName), solve(data));
      }
      return;
    }
  }
  // Local fallback only: stdin -> stdout when no /input file exists.
  const data = readFileSync(0);
  process.stdout.write(solve(data));
}

main();
