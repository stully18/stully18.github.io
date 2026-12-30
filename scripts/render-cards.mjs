// Renders the internship cards to public/cards. Run `npm run dev` first, then `npm run cards`.
// Needs Chrome; set CHROME_PATH if it is not in the usual place, and SITE_URL if not on port 3000.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const out = path.join(import.meta.dirname, "../public/cards");
const url = `${process.env.SITE_URL ?? "http://localhost:3000"}/card-art`;

const browser = await puppeteer.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
);
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 1200, deviceScaleFactor: 2 });
  const response = await page.goto(url, { waitUntil: "load" });
  if (!response?.ok()) throw new Error(`${url} returned ${response?.status()}`);
  await page.addStyleTag({ content: "html,body{background:transparent!important} nextjs-portal{display:none}" });
  await page.evaluate(() => document.fonts.ready);
  await mkdir(out, { recursive: true });

  const cards = await page.$$("[data-card]");
  if (!cards.length) throw new Error("No cards found");
  for (const card of cards) {
    const name = await card.evaluate((element) => element.dataset.card);
    await card.screenshot({ path: path.join(out, `${name}.webp`), type: "webp", quality: 92, omitBackground: true });
  }
  console.log(`Wrote ${cards.length} card pictures to public/cards`);
} finally {
  await browser.close();
}
