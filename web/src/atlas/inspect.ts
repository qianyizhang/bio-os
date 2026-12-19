import type { Catalog } from "./catalog.ts";
import { capability, inspectPacket, search } from "./questions.ts";

export const operations = {
  list: "",
  inspect: "investigation",
  search: "question",
  check: "question.json|-",
} as const;
export type Operation = keyof typeof operations;
export const usage = Object.entries(operations).map(([verb, argument]) =>
  ("node web/scripts/atlas.mjs " + verb + " " + argument).trim(),
);

export class UsageError extends Error {}

export function parseCommand(args: string[]) {
  const [verb, arg, ...extra] = args;
  if (!verb || !Object.hasOwn(operations, verb) || extra.length) throw new UsageError("Choose one operation.");
  const operation = verb as Operation;
  const wantsInput = !!operations[operation];
  if ((wantsInput && (!arg?.trim() || arg.startsWith("--"))) || (!wantsInput && arg !== undefined))
    throw new UsageError("Expected " + usage[Object.keys(operations).indexOf(operation)]);
  return { operation, arg: arg ?? "" };
}

/** CLI and web use the same search and capability description. No local state is read by default. */
export function run(c: Catalog, command: ReturnType<typeof parseCommand>, input?: unknown) {
  const { operation, arg } = command;
  switch (operation) {
    case "check":
      return inspectPacket(c, input);
    case "inspect":
      return capability(c, c.question(arg));
    case "search":
      return {
        revision: c.atlas.revision,
        matches: search(c, arg)
          .slice(0, 5)
          .map(({ q, matched }) => ({ matched, ...capability(c, q) })),
        open: "Keyword overlap alone cannot establish support. Check evidence and applicability.",
      };
    case "list":
      return {
        revision: c.atlas.revision,
        seed: c.seed.world.revision,
        catalog: c.atlas.investigations.map((q) => ({ id: q.id, question: q.question, scene: q.scene })),
      };
  }
}
