//Temporary check of config_align on real renders (runs inside the metrics image)
import fs from "fs/promises"
import { align } from "/metrics/source/app/metrics/align.mjs"
import { puppeteer } from "/metrics/source/app/metrics/utils.mjs"

const dir = "/w/tests/align/real"
const [side, base] = await Promise.all(["side.svg", "base.svg"].map(file => fs.readFile(`${dir}/${file}`, "utf8")))
const {aligned, height, measures} = await align([side, base], {paddings: ["0", "8 + 11%"]})
console.log("height", height, JSON.stringify(measures))
const browser = await puppeteer.launch()
for (const [name, svg] of [["side", aligned[0]], ["base", aligned[1]]]) {
  await fs.writeFile(`${dir}/${name}.aligned.svg`, svg)
  const page = await browser.newPage()
  await page.setViewport({width: 480, height})
  await page.setContent(svg, {waitUntil: puppeteer.events})
  await page.addStyleTag({content: "body { margin: 0; padding: 0; }"})
  await new Promise(solve => setTimeout(solve, 3000))
  await page.screenshot({path: `${dir}/${name}.aligned.png`, clip: {x: 0, y: 0, width: 480, height}})
}
await browser.close()
