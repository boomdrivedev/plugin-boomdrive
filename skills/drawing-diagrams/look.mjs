// node look.mjs <folder for the pictures> <file.d2 ...>
// Takes a picture of each drawing, light and dark, and names each word that runs out of its box.
// Look at the pictures: it cannot see a line that crosses a word.
import { mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { load } from "./places.mjs";

const [out, ...files] = process.argv.slice(2);
if (!files.length || files.some((file) => !file.endsWith(".d2"))) {
  console.error("usage: node look.mjs <folder for the pictures> <file.d2 ...>");
  process.exit(2);
}
mkdirSync(out, { recursive: true });

const { chromium } = await load("playwright-core/index.mjs");
const browser = await chromium.launch({ channel: "chrome" });
const drawings = files.flatMap((file) =>
  [".svg", ".dark.svg"].map((tail) => file.replace(/\.d2$/, tail)),
);
let bad = 0;

/** @param {any} page @param {string} file */
async function look(page, file) {
  await page.goto(pathToFileURL(resolve(file)).href);
  const [width, height] = await page.evaluate(() => {
    const svg = document.querySelector("svg");
    if (!svg) throw new Error("no picture in this file");
    const box = svg.viewBox.baseVal;
    svg.setAttribute("width", String(box.width));
    svg.setAttribute("height", String(box.height));
    return [box.width, box.height];
  });
  await page.setViewportSize({ width: Math.ceil(width), height: Math.ceil(height) });
  await page.waitForTimeout(150);
  const over = await page.evaluate(() =>
    [...document.querySelectorAll("g > .shape")].flatMap((shape) => {
      const box = shape.getBoundingClientRect();
      const words =
        shape.parentElement?.querySelectorAll(
          ":scope > text, :scope > svg text, :scope > g text",
        ) ?? [];
      return [...words]
        .filter((word) => {
          const at = word.getBoundingClientRect();
          const touches =
            at.width &&
            at.left < box.right &&
            at.right > box.left &&
            at.top < box.bottom &&
            at.bottom > box.top;
          return touches && (at.right > box.right - 4 || at.left < box.left + 4);
        })
        .map((word) => word.textContent);
    }),
  );
  if (over.length) {
    bad++;
    console.log(`${file}: out of its box: ${[...new Set(over)].join(" | ")}`);
  }
  await page.screenshot({ path: join(out, `${basename(file, ".svg")}.png`) });
}

// Four pages at once.
await Promise.all(
  [0, 1, 2, 3].map(async (n) => {
    const page = await browser.newPage();
    for (const file of drawings.filter((_, i) => i % 4 === n)) await look(page, file);
  }),
);
await browser.close();
console.log(`${drawings.length} drawings, ${bad} with words out of their box`);
process.exitCode = bad ? 1 : 0;
