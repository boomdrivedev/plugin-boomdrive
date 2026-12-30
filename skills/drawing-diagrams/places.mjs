// Where the programs find what they read: the skill's own files, the packages and a project's own symbols.
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const here = dirname(fileURLToPath(import.meta.url));

// The skill's folder can be read-only, so the packages lie in a cache of their own.
const modules =
  process.env.DRAWING_MODULES ||
  join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "drawing-diagrams", "node_modules");

/** The path of a file of a package. @param {string} path */
export function packaged(path) {
  const file = join(modules, path);
  if (existsSync(file)) return file;
  console.error(`${file} is not there. SKILL.md says how to install the packages.`);
  process.exit(1);
}

/** Loads a module of a package. @param {string} path */
export const load = (path) => import(pathToFileURL(packaged(path)).href);

/**
 * The folder of a project's own symbols: the first one with a things.json, from the
 * drawing's folder upward, each folder's own diagrams/ included.
 * @param {string} drawing
 */
export function projectOf(drawing) {
  let folder = dirname(resolve(drawing));
  for (;;) {
    for (const each of [folder, join(folder, "diagrams")])
      if (existsSync(join(each, "things.json"))) return each;
    // A repository's root is the end of the project.
    if (existsSync(join(folder, ".git")) || dirname(folder) === folder) return undefined;
    folder = dirname(folder);
  }
}
