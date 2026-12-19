// Restrict the static build to the reviewed, standalone films. Each film is
// self-contained and carries its own notices. Only its directory is loaded
// with the atlas. The browser fetches a film on explicit request.
import { lstatSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(process.cwd(), "../journeys");
const { films } = JSON.parse(readFileSync(resolve(process.cwd(), "public/worlds/atlas.json"), "utf8"));
const present = Object.fromEntries(
  films
    .filter(
      ({ file }) =>
        /^[A-Za-z0-9-]+\.html$/.test(file) && lstatSync(resolve(root, file), { throwIfNoEntry: false })?.isFile(),
    )
    .map(({ id, file }) => [id, file]),
);

export function getStaticPaths() {
  return ["index.json", ...Object.values(present)].map((file) => ({ params: { file } }));
}

export async function GET({ params }) {
  if (params.file === "index.json") return Response.json(present);
  if (!Object.values(present).includes(params.file)) return new Response(null, { status: 404 });
  return new Response(await readFile(resolve(root, params.file)), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
