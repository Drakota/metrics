/**
 * Plan the space to add so that two renders line up
 * Each render is described by the vertical position of its modules headers ("anchors") and of its content end
 * When both renders have the same number of modules, headers are paired in order (1st with 1st, 2nd with 2nd...)
 * and the lowest of each pair sets the position of both
 * Otherwise only the first headers are lined up, so that modules of each render stay evenly spaced
 * Then the shortest render is stretched so both contents end at the same height:
 * - the space is shared evenly between its modules that are not paired with the other render
 * - when there are none, it is added after its last module
 * Returns the space to add before each module and after the last one, for both renders
 */
export function plan(a, b) {
  const pads = [a, b].map(({anchors}) => ({before: anchors.map(() => 0), after: 0}))
  const shift = [0, 0]
  const paired = a.anchors.length === b.anchors.length ? a.anchors.length : Math.min(1, a.anchors.length, b.anchors.length)
  for (let i = 0; i < paired; i++) {
    const y = [a.anchors[i] + shift[0], b.anchors[i] + shift[1]]
    const delta = Math.abs(y[0] - y[1])
    if (delta < 0.5)
      continue
    const lower = y[0] < y[1] ? 0 : 1
    pads[lower].before[i] += delta
    shift[lower] += delta
  }
  const end = [a.end + shift[0], b.end + shift[1]]
  const delta = Math.abs(end[0] - end[1])
  if (delta >= 0.5) {
    const shorter = end[0] < end[1] ? 0 : 1
    const extra = pads[shorter].before.length - paired
    if (extra > 0) {
      for (let i = paired; i < pads[shorter].before.length; i++)
        pads[shorter].before[i] += delta / extra
    }
    else {
      pads[shorter].after += delta
    }
  }
  return pads
}

/**Parse padding setting (same format as "config_padding") */
function padding(paddings) {
  const padding = {width: 1, height: 1, absolute: {width: 0, height: 0}}
  paddings = Array.isArray(paddings) ? paddings : `${paddings}`.split(",").map(x => x.trim())
  for (const [i, dimension] of [[0, "width"], [1, "height"]]) {
    let operands = paddings?.[i] ?? paddings[0]
    let {relative} = operands.match(/(?<relative>[+-]?[\d.]+)%$/)?.groups ?? {}
    operands = operands.replace(relative, "").trim()
    let {absolute} = operands.match(/^(?<absolute>[+-]?[\d.]+)/)?.groups ?? {}
    if (Number.isFinite(Number(absolute)))
      padding.absolute[dimension] = Number(absolute)
    if (Number.isFinite(Number(relative)))
      padding[dimension] = 1 + Number(relative / 100)
  }
  return padding
}

/**Measure modules headers and content end of a loaded render (runs in browser) */
function measure() {
  const wrapper = document.querySelector(".items-wrapper")
  const end = document.querySelector("#metrics-end")
  if ((!wrapper) || (!end))
    return null
  const modules = [...wrapper.children].filter(element => (!element.classList.contains("metrics-align-spacer")) && (element.querySelector("h1, h2")))
  return {
    anchors: modules.map(element => element.querySelector("h1, h2").getBoundingClientRect().top),
    end: end.getBoundingClientRect().top,
  }
}

/**Add space to a loaded render (runs in browser) */
function apply({before, after}) {
  const wrapper = document.querySelector(".items-wrapper")
  const spacer = (element, height, position) => {
    if (height < 0.05)
      return
    let node = position === "after" ? wrapper.lastElementChild : element.previousElementSibling
    if (!node?.classList.contains("metrics-align-spacer")) {
      node = document.createElementNS("http://www.w3.org/1999/xhtml", "div")
      node.setAttribute("class", "metrics-align-spacer")
      node.setAttribute("style", "height: 0px;")
      if (position === "after")
        wrapper.appendChild(node)
      else
        wrapper.insertBefore(node, element)
    }
    const current = Number.parseFloat(node.style.height) || 0
    node.setAttribute("style", `height: ${Math.round((current + height) * 100) / 100}px;`)
  }
  const modules = [...wrapper.children].filter(element => (!element.classList.contains("metrics-align-spacer")) && (element.querySelector("h1, h2")))
  modules.forEach((element, i) => spacer(element, before[i] ?? 0, "before"))
  spacer(null, after, "after")
}

/**
 * Align two classic-like renders so their modules headers line up and they end at the same height
 * Spacers added by a previous alignment are removed first, so a render can be aligned again
 */
export async function align(renders, {paddings = "0, 8 + 11%"} = {}) {
  const {puppeteer} = await import("./utils.mjs")
  const browser = await puppeteer.launch()
  try {
    const pages = []
    for (const rendered of renders) {
      const page = await browser.newPage()
      page.setViewport({width: 980, height: 980})
      page.on("console", message => console.debug(`metrics/align > puppeteer > ${message.text()}`))
      await page.setContent(rendered, {waitUntil: puppeteer.events})
      await page.addStyleTag({content: "body { margin: 0; padding: 0; }"})
      const animated = await page.evaluate(() => {
        document.querySelectorAll(".metrics-align-spacer").forEach(element => element.remove())
        const svg = document.querySelector("svg")
        const animated = !svg.classList.contains("no-animations")
        svg.classList.add("no-animations")
        svg.setAttribute("height", 99999)
        return animated
      })
      await new Promise(solve => setTimeout(solve, 800))
      pages.push({page, animated})
    }

    //Iterate as added space may change margins collapsing
    let measures = []
    for (let i = 0; i < 4; i++) {
      measures = await Promise.all(pages.map(({page}) => page.evaluate(measure)))
      if (measures.some(measure => !measure))
        throw new Error("could not find modules to align (only classic-like templates are supported)")
      console.debug(`metrics/align > pass ${i}: ${JSON.stringify(measures)}`)
      const pads = plan(...measures)
      if (pads.every(({before, after}) => [...before, after].every(value => value < 0.5)))
        break
      await Promise.all(pages.map(({page}, j) => page.evaluate(apply, pads[j])))
    }

    //Resize both renders to the same height
    const {height: ratio, absolute} = padding(paddings)
    const height = Math.max(...measures.map(({end}) => Math.max(1, Math.ceil(end * ratio + absolute.height))))
    console.debug(`metrics/align > height set to ${height}`)
    const aligned = []
    for (const {page, animated} of pages) {
      aligned.push(
        await page.evaluate((height, animated) => {
          const svg = document.querySelector("svg")
          svg.setAttribute("height", height)
          if (animated)
            svg.classList.remove("no-animations")
          return new XMLSerializer().serializeToString(svg)
        }, height, animated),
      )
      await page.close()
    }
    return {aligned, height, measures}
  }
  finally {
    await browser.close()
  }
}
