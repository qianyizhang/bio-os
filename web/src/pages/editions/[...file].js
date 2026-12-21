// Public reading editions only. Never enumerate sibling workspaces or private copies.
import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(process.cwd(), "..");
const files = new Map();
const editions = [];
const types = { ".html": "text/html; charset=utf-8", ".webp": "image/webp", ".mp4": "video/mp4" };

function include(key, folder, names) {
  if (!names.every((name) => /^(?:previews\/)?[A-Za-z0-9_-]+\.(?:html|webp|mp4)$/.test(name)))
    throw new Error("Unexpected file in public edition " + key);
  const entries = names.map((name) => [key + "/" + name, resolve(root, folder, name)]);
  if (!entries.every(([, path]) => lstatSync(path, { throwIfNoEntry: false })?.isFile() && realpathSync(path) === path))
    return;
  editions.push(key);
  for (const [url, path] of entries) files.set(url, path);
}

const { films } = JSON.parse(readFileSync("public/worlds/atlas.json", "utf8"));
include("human", "journeys", [
  "index.html",
  ...films.flatMap(({ file, id }) => [file, "previews/" + id + ".webp"]),
  "previews/hemoglobin.webp",
  "previews/islet.webp",
  "previews/Metabolism.mp4",
  "previews/The-red-cell.mp4",
]);
const manifest = resolve(root, "collections/what-is-life/source/releases.mjs");
if (existsSync(manifest)) {
  const { siteFiles } = await import(/* @vite-ignore */ pathToFileURL(manifest).href);
  include("life", "collections/what-is-life/site", siteFiles);
}

export function getStaticPaths() {
  return ["index.json", ...files.keys()].map((file) => ({ params: { file } }));
}

export async function GET({ params }) {
  if (params.file === "index.json") return Response.json(editions);
  const path = files.get(params.file);
  if (!path) return new Response(null, { status: 404 });
  return new Response(await readFile(path), { headers: { "Content-Type": types[extname(path)] } });
}
