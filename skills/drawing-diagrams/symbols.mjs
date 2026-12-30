// node symbols.mjs [folder]
// With a folder it writes _project.d2 there, from that project's own things.json: one class for each
// kind of thing, with its sign. Without one it writes the skill's own _symbols.d2.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { here, load, packaged } from "./places.mjs";

/** The ink and the ground of each colour. @type {Record<string, [string, string]>} */
const hue = {
  gold: ["#8a6a0c", "#f4e9c8"],
  blue: ["#2f5fa7", "#e1eaf8"],
  green: ["#2b7d55", "#dcf0e5"],
  violet: ["#6a4aa3", "#ebe3f7"],
  teal: ["#0f7480", "#d9eff1"],
  orange: ["#b3551c", "#fae5d6"],
  red: ["#b33a30", "#fbe4e1"],
  gray: ["#4a505b", "#e9e7e0"],
};
/** The symbols that every system has. @type {Record<string, [string, string]>} */
const everywhere = {
  files: ["folder-archive", "blue"],
  running: ["play", "blue"],
  done: ["circle-check", "green"],
  person: ["user-round", "gold"],
  team: ["users-round", "gold"],
  page: ["panels-top-left", "blue"],
  store: ["database", "violet"],
  key: ["key-round", "gold"],
  touch: ["fingerprint", "gold"],
  site: ["globe", "blue"],
  laptop: ["laptop", "gray"],
  phone: ["smartphone", "gray"],
  ask: ["mouse-pointer-click", "blue"],
  happened: ["zap", "orange"],
  shown: ["eye", "green"],
  broken: ["triangle-alert", "red"],
  again: ["rotate-ccw", "teal"],
  tests: ["flask-conical", "orange"],
  stop: ["octagon-x", "red"],
  bell: ["bell", "gold"],
  function: ["square-function", "orange"],
  queue: ["list-end", "blue"],
  server: ["server", "gray"],
};

const simple = await load("simple-icons/index.mjs");
/** @param {string} svg */
const uri = (svg) => `"data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"`;
/** What is drawn inside an icon of Lucide. @param {string} name */
const lucide = (name) =>
  readFileSync(packaged(`lucide-static/icons/${name}.svg`), "utf8")
    .replace(/[\s\S]*?<svg[\s\S]*?>/, "")
    .replace("</svg>", "");
/** @param {string} name @param {string} ink */
const glyph = (name, ink) => {
  if (name.startsWith("si:")) {
    const brand = simple[`si${name[3].toUpperCase()}${name.slice(4)}`];
    if (!brand) throw new Error(`Simple Icons has no ${name.slice(3)}`);
    return `<path transform="translate(13 13) scale(.917)" fill="#${brand.hex.toLowerCase()}" d="${brand.path}"/>`;
  }
  return `<g transform="translate(12 12)" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${lucide(name)}</g>`;
};
/** @param {[string, string]} thing */
const chip = ([name, colour]) => {
  if (!hue[colour]) throw new Error(`${colour} is none of: ${Object.keys(hue).join(", ")}`);
  const [ink, ground] = hue[colour];
  return uri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="${ground}"/>${glyph(name, ink)}</svg>`,
  );
};

// Small pictures of screens, for a screen flow.
const bar = (
  /** @type {number} */ x,
  /** @type {number} */ y,
  /** @type {number} */ w,
  /** @type {number} */ h,
  c = "#dedbd2",
  r = 3,
) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
/** @param {string} inner */
const screen = (inner) =>
  uri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 156"><rect x="1" y="1" width="238" height="154" rx="12" fill="#fffefb" stroke="#d8d4c9" stroke-width="2"/><path d="M1 32H239" stroke="#dedbd2" stroke-width="2"/>${inner}</svg>`,
  );
/** @param {number} x @param {number} y @param {number} n @param {number} w */
const lines = (x, y, n, w) =>
  Array.from({ length: n }, (_, i) => bar(x, y + i * 13, i % 3 === 2 ? w * 0.65 : w, 5)).join("");
const screens = () => ({
  "screen-rail": screen(
    `<path d="M84 32V155" stroke="#dedbd2" stroke-width="2"/><rect x="2" y="40" width="81" height="52" fill="#f4e9c8"/><rect x="2" y="40" width="4" height="52" fill="#8a6a0c"/>${lines(14, 48, 2, 58)}${bar(14, 74, 30, 11, "#8a6a0c")}${bar(48, 74, 24, 11)}${lines(14, 102, 4, 56)}${[98, 146, 194].map((x) => bar(x, 44, 36, 24, "#efede6", 5)).join("")}${bar(98, 76, 36, 24, "#efede6", 5)}${bar(146, 76, 36, 24, "#efede6", 5)}`,
  ),
  "screen-drawer": screen(
    `<path d="M84 32V155" stroke="#dedbd2" stroke-width="2"/>${lines(14, 46, 7, 54)}${bar(100, 46, 92, 10, "#4a505b")}${lines(100, 66, 3, 122)}${bar(100, 112, 46, 16, "#8a6a0c", 5)}${bar(152, 112, 40, 16, "#dedbd2", 5)}`,
  ),
  "screen-touch": screen(
    `${bar(52, 46, 136, 92, "#efede6", 12)}<g transform="translate(102 60) scale(1.5)" fill="none" stroke="#8a6a0c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${lucide("fingerprint")}</g>${bar(88, 112, 64, 6)}`,
  ),
  "screen-board": screen(
    [14, 70, 126, 182]
      .map(
        (x, i) =>
          `${bar(x, 42, 36, 6, "#4a505b")}${Array.from({ length: [2, 1, 3, 1][i] }, (_, n) => bar(x, 56 + n * 28, 46, 22, i === 2 && n === 0 ? "#d9eff1" : "#efede6", 5)).join("")}`,
      )
      .join(""),
  ),
  "screen-form": screen(
    `${bar(14, 44, 96, 9, "#4a505b")}<rect x="14" y="62" width="212" height="56" rx="7" fill="#f7f6f2" stroke="#d8d4c9" stroke-width="2"/>${lines(24, 72, 2, 150)}${bar(14, 128, 52, 16, "#8a6a0c", 5)}`,
  ),
});

const card =
  'shape: rectangle; width: 262; height: 84; label.near: center-left; icon.near: center-left; style: {fill: "#fffefb"; stroke: "#dedbd2"; stroke-width: 1; border-radius: 14; font-size: 17; font-color: "#0e1116"}';
/** @param {Record<string, [string, string]>} things */
const cards = (things) =>
  Object.entries(things).map(([kind, thing]) => `  ${kind}: {icon: ${chip(thing)}; ${card}}`);
/** One name keeps one symbol: a project's own never stands for something that the style has. @param {string} folder */
function ownThings(folder) {
  /** @type {Record<string, [string, string]>} */
  const own = JSON.parse(readFileSync(join(folder, "things.json"), "utf8"));
  const style = readFileSync(join(here, "_style.d2"), "utf8");
  const taken = [...style.matchAll(/^ {2}(\w+): \{/gm)].map(([, name]) => name);
  for (const name of Object.keys(own)) {
    if (!/^\w+$/.test(name)) throw new Error(`${name}: a name holds letters, digits and _ alone`);
    if (name in everywhere || taken.includes(name))
      throw new Error(`${name}: the guide has this name already, so give the thing another`);
  }
  return own;
}

/** @param {string} file @param {string[]} classes */
const write = (file, classes) =>
  writeFileSync(
    file,
    `# One class for each kind of thing. The sign and its colour always mean the same.\nclasses: {\n${classes.join("\n")}\n}\n`,
  );
const folder = process.argv[2];
try {
  if (folder) write(join(folder, "_project.d2"), cards(ownThings(folder)));
  else
    write(join(here, "_symbols.d2"), [
      ...cards(everywhere),
      ...Object.entries(screens()).map(
        ([kind, picture]) =>
          `  ${kind}: {shape: image; icon: ${picture}; width: 240; height: 156; label.near: top-left; style: {font-size: 16; bold: true; font-color: "#0e1116"}}`,
      ),
    ]);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
