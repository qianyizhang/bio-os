#!/usr/bin/env node
/** Read the same catalog and exported question that the browser sees. No network or model calls. */
import { readFile, stat } from "node:fs/promises";
import { catalog } from "../src/atlas/catalog.ts";
import { parseCommand, run, UsageError, usage } from "../src/atlas/inspect.ts";

const maxBytes = 500_000;
async function packet(path) {
  let raw;
  if (path === "-") {
    const chunks = [];
    let size = 0;
    for await (const chunk of process.stdin) {
      size += chunk.length;
      if (size > maxBytes) throw new UsageError("Question export exceeds 500 KB.");
      chunks.push(chunk);
    }
    raw = Buffer.concat(chunks).toString("utf8");
  } else {
    const metadata = await stat(path);
    if (!metadata.isFile() || metadata.size > maxBytes) throw new UsageError("Expected a question file up to 500 KB.");
    raw = await readFile(path, "utf8");
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new UsageError("Invalid question JSON.");
  }
}

async function main(args) {
  if (args.length === 1 && args[0] === "--help") return { usage };
  const command = parseCommand(args);
  const bundle = async (id) =>
    JSON.parse(await readFile(new URL(`../public/worlds/${id}.json`, import.meta.url), "utf8"));
  const c = catalog(await bundle("atlas"), await bundle("glp1"));
  return run(c, command, command.operation === "check" ? await packet(command.arg) : undefined);
}

try {
  console.log(JSON.stringify(await main(process.argv.slice(2)), null, 2));
} catch (error) {
  const invalid = error instanceof UsageError;
  console.error(JSON.stringify({ error: error.message, ...(invalid ? { usage } : {}) }));
  process.exitCode = invalid ? 2 : 1;
}
