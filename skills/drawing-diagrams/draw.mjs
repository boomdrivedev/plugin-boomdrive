// node draw.mjs [--project <folder>] <file.d2 ...>
// Writes <file>.svg and <file>.dark.svg beside each drawing. The sources are plain D2.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { here, load, projectOf } from "./places.mjs";

const { values, positionals } = parseArgs({
  options: { project: { type: "string" } },
  allowPositionals: true,
});
if (!positionals.length || positionals.some((file) => !file.endsWith(".d2"))) {
  console.error("usage: node draw.mjs [--project <folder>] <file.d2 ...>");
  process.exit(2);
}

const { D2 } = await load("@d2lang/d2/dist/node-esm/index.js");
/** @param {string} cut */
const font = (cut) => new Uint8Array(readFileSync(join(here, "fonts", `Plex-${cut}.ttf`)));

/** Each colour of the light picture, and what it is in the dark one. @type {Record<string, string>} */
const dark = {
  "#f7f6f2": "#0e1116",
  "#efede6": "#151920",
  "#fffefb": "#1b2029",
  "#dedbd2": "#2f353f",
  "#d8d4c9": "#3a414d",
  "#0e1116": "#f2f1ec",
  "#181717": "#f2f1ec",
  "#5d6370": "#a3a9b5",
  "#8a8f98": "#747b88",
  "#a9a69c": "#5a616e",
  "#8a6a0c": "#e0b93f",
  "#f4e9c8": "#33290f",
  "#2f5fa7": "#86b1f2",
  "#e1eaf8": "#182742",
  "#2b7d55": "#66cb9b",
  "#dcf0e5": "#132e22",
  "#6a4aa3": "#bda3ee",
  "#ebe3f7": "#281d3e",
  "#0f7480": "#5cc6d2",
  "#d9eff1": "#0f2d31",
  "#e6f2f3": "#10262a",
  "#b3551c": "#ee9d66",
  "#fae5d6": "#38220f",
  "#b33a30": "#f28b82",
  "#fbe4e1": "#3a1a18",
  "#4a505b": "#b9bfca",
  "#e9e7e0": "#262c36",
};
/** Turns the colours dark, those inside an embedded sign too. @param {string} text @returns {string} */
const paint = (text) =>
  text
    .replace(
      /base64,([A-Za-z0-9+/=]+)/g,
      (_, held) =>
        `base64,${Buffer.from(paint(Buffer.from(held, "base64").toString())).toString("base64")}`,
    )
    .replace(/#[0-9a-f]{6}\b/g, (each) => dark[each] ?? each);

// The fine tuning of a card, which D2 has no words for: its two lines beside the sign, and a soft shadow.
/** @param {string[]} kinds @param {boolean} isDark */
const css = (kinds, isDark) => {
  /** @param {string} tail */
  const all = (tail) => kinds.map((kind) => `.${kind}${tail}`).join(",");
  return `.md-text{font-size:14px}.md-text.text-bold{font-size:17px}${all(" .md-text:not(.text-bold)")}{fill:${isDark ? "#a3a9b5" : "#5d6370"}!important}${all(">svg>rect")}{display:none}${all(">image")}{transform:translateX(12px)}${all(">svg>g")}{transform:translateX(65px)}[class*="screen-"]>text{transform:translate(9px,2px)}.panel>text,.inside>text,.elsewhere>text,.sandbox>text,.vault>text{transform:translate(14px,10px)}${all(">.shape>*")}{filter:drop-shadow(0 1px 1.5px rgba(${isDark ? "0,0,0,.5" : "15,17,22,.09"})) drop-shadow(0 5px 12px rgba(${isDark ? "0,0,0,.38" : "15,17,22,.07"}))}@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
};

const style = readFileSync(join(here, "_style.d2"), "utf8");
const symbols = readFileSync(join(here, "_symbols.d2"), "utf8");

/** The project's own symbols. A project that has none draws with those of every system. @param {string} file */
function ownSymbols(file) {
  const folder = values.project ?? projectOf(file);
  if (!folder) return "classes: {}\n";
  const written = join(folder, "_project.d2");
  if (existsSync(written)) return readFileSync(written, "utf8");
  throw new Error(`${folder} has no _project.d2. Write it with: node symbols.mjs ${folder}`);
}

const d2 = new D2();
/** @param {string} file */
async function draw(file) {
  const project = ownSymbols(file);
  const source = readFileSync(file, "utf8");
  const kinds = [...(symbols + project).matchAll(/^ {2}(\w+): \{icon/gm)].map(([, kind]) => kind);
  for (const isDark of [false, true]) {
    /** @param {string} text */
    const shade = (text) => (isDark ? paint(text) : text);
    const made = await d2.compile(
      {
        fs: {
          "_style.d2": shade(style),
          "_symbols.d2": shade(symbols),
          "_project.d2": shade(project),
          index: shade(source),
        },
        inputPath: "index",
      },
      {
        layout: "tala",
        pad: 40,
        themeID: 0,
        fontRegular: font("Regular"),
        fontItalic: font("Italic"),
        fontBold: font("Bold"),
        fontSemibold: font("SemiBold"),
      },
    );
    const name = basename(file, ".d2") + (isDark ? ".dark" : "");
    const drawn = await d2.render(made.diagram, {
      ...made.renderOptions,
      noXMLTag: true,
      salt: name,
    });
    const svg = drawn
      .replace("</style>", `${css(kinds, isDark)}</style>`)
      .replace(/(class="md-text[^>]*?) textLength="[\d.]+" lengthAdjust="spacingAndGlyphs"/g, "$1");
    writeFileSync(join(dirname(resolve(file)), `${name}.svg`), svg);
    if (!isDark) console.log(file, svg.match(/viewBox="[^"]+"/)?.[0]);
  }
}

for (const file of positionals)
  try {
    await draw(file);
  } catch (error) {
    console.error(file, String(error instanceof Error ? error.message : error).slice(0, 600));
    process.exitCode = 1;
  }
await d2.dispose?.();
process.exit();
