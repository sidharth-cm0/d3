import { layoutNextLine, prepareWithSegments, type PreparedTextWithSegments } from "@chenglou/pretext"
import { isGroqCoolingDown } from "../llm/cerebras.ts"
import { centeredAt, type Point } from "../point.ts"
import { createAttentionKnobs } from "../text/attention-knobs.ts"
import { caretAt, isAhead, pointAt, type Caret, type TextMetrics } from "../text/caret.ts"
import { simulatedSource } from "../text/completion.ts"
import { createConnections } from "../text/connections.ts"
import { makeDraggable } from "../text/drag.ts"
import { createFutureKnobs } from "../text/future-knobs.ts"
import { onPressAndHold } from "../text/hold.ts"
import { createKeywordRelevance } from "../text/keyword-relevance.ts"
import { layoutLines } from "../text/layout.ts"
import { createLeftRail } from "../text/left-rail.ts"
import { liveScreenplayAttention } from "../d3/attention.ts"
import { liveScreenplayDimension } from "../d3/dimensions.ts"
import { liveScreenplaySource } from "../d3/live-source.ts"
import { saveCurrentProjectContent, type ScriptProject } from "../d3/projects.ts"
import { getActiveWorld } from "../d3/world.ts"
import { circleOf } from "../text/links.ts"
import { liveInfluence } from "../text/live-influence.ts"
import { bindModeToggle } from "../text/live-mode.ts"
import { liveRealization } from "../text/live-realization.ts"
import { liveRelevance } from "../text/live-relevance.ts"
import { createPointer, type Aim, type PointerTarget, type SelectionPreview, type Zone } from "../text/pointer.ts"
import { wordSpans, type Span } from "../text/segments.ts"
import { simulatedAttention } from "../text/simulated-attention.ts"
import { simulatedDimension } from "../text/simulated-dimension.ts"
import { simulatedInfluence } from "../text/simulated-influence.ts"
import { simulatedRealization } from "../text/simulated-realization.ts"
import { simulatedRelevance } from "../text/simulated-relevance.ts"
import { isSoundOn, setSoundOn, startSound, type Sound } from "../text/sound/engine.ts"
import { sounds } from "../text/sound/sounds.ts"
import { showStatus } from "../text/status-line.ts"
import { storyLayoutOf, type StoryLayout } from "../text/story-layout.ts"
import { domPointAt, textOffsetOf } from "../text/text-offsets.ts"
import { createTextStream, type Steering } from "../text/text-stream.ts"
import { countWords, firstWords } from "../text/words.ts"

const DWELL_MS = 100
const BUFFER_WORDS = 300
const RETRY_MS = 5000
const MAX_RETRY_MS = 30000
const HOLD_MS = 400
const DOUBLE_PRESS_MS = 400
const RAIL_GAP_PX = 12
const DRAG_SPEED_FULL = 1.2
const TRAY_PAD_PX = -1

export type CockpitOptions = {
  onSaveIndicator?: (msg: string) => void
  onProjectUpdated?: (scriptText: string) => void
}

export type CockpitController = {
  loadProject: (project: ScriptProject) => void
  writeBeat: (beatText: string, placement: "cursor" | "end") => void
  saveProjectNow: () => void
  refreshWorld: () => void
  destroy: () => void
}

export function mountCockpitEngine(
  container: HTMLElement,
  options: CockpitOptions = {},
): CockpitController {
  const element = container.querySelector<HTMLElement>("#text")!
  const handle = container.querySelector<HTMLButtonElement>("#pointer")!
  const statusElement = container.querySelector<HTMLElement>("#status")!
  const soundToggle = container.querySelector<HTMLButtonElement>("#sound-toggle")!
  const modeToggle = container.querySelector<HTMLButtonElement>("#mode-toggle")!
  const extraLink = container.querySelector<HTMLAnchorElement>("#extra-link")!
  const railElement = container.querySelector<HTMLElement>("#rail")!
  const style = getComputedStyle(element)

  const measure = document.createElement("canvas").getContext("2d")!
  measure.font = style.font

  const urlParams = new URLSearchParams(location.search)
  const isLive = urlParams.get("live") === "false" || urlParams.get("sim") === "true" ? false : true
  const stream = createTextStream(isLive ? liveScreenplaySource : simulatedSource, render)
  const rail = createLeftRail(railElement)
  const connections = createConnections({ source: isLive ? liveInfluence : simulatedInfluence, onChange: refreshRail })
  const relevance = createKeywordRelevance(isLive ? liveRelevance : simulatedRelevance, refreshRail)
  const attention = createAttentionKnobs({
    source: isLive ? liveScreenplayAttention : simulatedAttention,
    textElement: element,
    knob: handle,
    linkPath: container.querySelector<SVGPathElement>("#attention-links")!,
    activeLinkPath: container.querySelector<SVGPathElement>("#attention-active-link")!,
    isPastEnd: (point) => isAhead(caretAt(point, metricsOf()), caret),
    onChange: invalidateFuture,
    onHover: (phrase) => {
      connections.focusPhrase(phrase)
      refreshRail()
    },
    onPaint: refreshRail,
  })
  const futureKnobs = createFutureKnobs({
    template: container.querySelector<HTMLTemplateElement>("#future-knob")!,
    mainKnob: handle,
    linkPath: container.querySelector<SVGPathElement>("#future-links")!,
    tunedLinkPath: container.querySelector<SVGPathElement>("#future-tuned-link")!,
    hud: container.querySelector<SVGGElement>("#future-hud")!,
    source: isLive ? liveScreenplayDimension : simulatedDimension,
    realization: isLive ? liveRealization : simulatedRealization,
    textElement: element,
    context: () => ({ text: shownText, leads: attention.leads() }),
    onChange: invalidateFuture,
  })

  let caret: Caret = { line: 0, x: 0 }
  let shownText = ""
  let story: StoryLayout = { content: "", text: "", combined: "", sentences: [] }
  let railFrame: number | undefined
  let shownCount: number | undefined
  let restCount = 0
  let restTimer: number | undefined
  let isRegenerationHeld = false
  let dwellTimer: number | undefined
  let dwellCount = 0
  let topUpTimer: number | undefined
  let retryAt = 0
  let retryMs = RETRY_MS
  let isFutureStale = false
  let prepared: { text: string; layout: PreparedTextWithSegments } | undefined
  let holdSound: Sound | undefined
  let didHold = false
  let lastDrag: { point: Point; at: number } | undefined
  let autoSaveTimer: number | undefined

  function scheduleAutoSave() {
    clearTimeout(autoSaveTimer)
    autoSaveTimer = setTimeout(() => {
      if (stream.text) {
        saveCurrentProjectContent(stream.text, getActiveWorld())
        options.onSaveIndicator?.("Saved")
        setTimeout(() => options.onSaveIndicator?.(""), 2000)
        options.onProjectUpdated?.(stream.text)
      }
    }, 1000)
  }

  const liveKeysDialog = document.querySelector<HTMLDialogElement>("#live-keys")
  if (liveKeysDialog) {
    bindModeToggle(modeToggle, liveKeysDialog, isLive)
  }

  startSound()
  showSoundToggle()
  const soundListener = () => {
    setSoundOn(!isSoundOn())
    showSoundToggle()
  }
  soundToggle.addEventListener("click", soundListener)

  const dblClickListener = () => (didHold ? (didHold = false) : detachAllOrExpand())
  handle.addEventListener("dblclick", dblClickListener)
  const pointerEnterListener = (e: Event) => {
    const pe = e as PointerEvent
    if (!pe.buttons) sounds.knobHover(pe.pageX)
  }
  handle.addEventListener("pointerenter", pointerEnterListener)
  const pointerDownListener = (e: Event) => {
    const pe = e as PointerEvent
    didHold = false
    sounds.knobGrab(pe.pageX)
  }
  handle.addEventListener("pointerdown", pointerDownListener)

  onPressAndHold(
    handle,
    HOLD_MS,
    ({ pageX, pageY, pointerId }) => {
      didHold = true
      const cRect = container.getBoundingClientRect()
      futureKnobs.spawn({ x: pageX - (cRect.left + scrollX), y: pageY - (cRect.top + scrollY) }, pointerId)
    },
    {
      onSweep: () => (holdSound = sounds.holdSweep(circleOf(handle).center.x, HOLD_MS / 1000)),
      onSweepEnd: (completed) => completed || holdSound?.stop(),
      secondPressWithin: DOUBLE_PRESS_MS,
    },
  )

  makeDraggable(handle, {
    onDrag: (point) => {
      handle.toggleAttribute("data-dragging", true)
      const before = shownCount
      const cRect = container.getBoundingClientRect()
      const inContainer = {
        x: point.x - (cRect.left + scrollX),
        y: point.y - (cRect.top + scrollY),
      }
      moveTo(inContainer)
      discardIfBehindRest()
      soundWordsCrossed(before, inContainer)
    },
    onDrop: () => {
      if (handle.hasAttribute("data-dragging")) sounds.knobRelease(circleOf(handle).center.x)
      handle.removeAttribute("data-dragging")
      lastDrag = undefined
    },
  })

  createPointer({
    layer: container.querySelector<HTMLElement>("#cursor")!,
    targets: pointerTargets,
    isDragging: () => handle.hasAttribute("data-dragging") || container.querySelector(".future[data-dragging]") !== null || attention.isDragging(),
    zoneAt,
    caretAt: caretBoxAt,
    selection: selectionPreview,
    aim: aimAt,
    pull: pullToward,
  })

  const resizeListener = () => moveTo(pointAt(caret, metricsOf()))
  window.addEventListener("resize", resizeListener)

  function moveTo({ x, y }: Point) {
    const cRect = container.getBoundingClientRect()
    const { left, width } = element.getBoundingClientRect()
    const elLeft = left - cRect.left
    const point = { x: Math.min(x, elLeft + width), y }
    caret = caretAt(point, metricsOf())
    handle.style.translate = centeredAt(point, handle.offsetWidth)
    render()
    restartRest()
    autoScrollPointerIntoView()
  }

  function autoScrollPointerIntoView() {
    const knob = handle.getBoundingClientRect()
    const trayMargin = 42
    if (knob.bottom > window.innerHeight - trayMargin) {
      window.scrollBy({ top: knob.bottom - (window.innerHeight - trayMargin), behavior: "auto" })
    } else if (knob.top < 56) {
      window.scrollBy({ top: knob.top - 56, behavior: "auto" })
    }
  }

  function restartRest() {
    clearTimeout(restTimer)
    restTimer = setTimeout(() => {
      restCount = shownCount ?? 0
      isRegenerationHeld = false
      topUp()
    }, DWELL_MS)
  }

  function discardIfBehindRest() {
    const count = shownCount ?? 0
    if (count >= restCount) return
    stream.truncate(count)
    restCount = count
    isRegenerationHeld = true
  }

  function detachAllOrExpand() {
    if (!attention.isExpanded() && !futureKnobs.count()) return revealAttention()
    sounds.collapse(circleOf(handle).center.x)
    attention.collapse()
    futureKnobs.clear()
  }

  async function revealAttention() {
    await attention.expand()
    regenerateFuture()
    afterStreaming(futureKnobs.preload)
  }

  function render() {
    const lines = layoutLines(prepareWords(), caret, element.getBoundingClientRect().width)
    const text = lines.join(" ")
    const count = countWords(text)

    if (count !== shownCount) restartDwell()
    shownCount = count
    scheduleTopUp()
    story = storyLayoutOf(lines, stream.text)
    if (element.textContent !== story.content) element.textContent = story.content
    connections.update(story)
    shownText = text
    attention.update(text)
    futureKnobs.follow(story)
    report()
    scheduleAutoSave()
  }

  function invalidateFuture() {
    refreshRail()
    isFutureStale = true
    restartDwell()
    report()
  }

  function report() {
    const activity = stream.activity()
    const buffer = Math.max(0, countWords(stream.text) - (shownCount ?? 0))
    handle.toggleAttribute("data-generating", activity.isGenerating)
    handle.style.setProperty("--buffer", `${Math.min(1, buffer / BUFFER_WORDS)}`)
    showStatus(statusElement, {
      ...activity,
      words: shownCount ?? 0,
      buffer,
      boxes: attention.leads().length,
      steering: futureKnobs.controls().length,
      pinned: futureKnobs.pinnedCount(),
    })
  }

  function restartDwell() {
    clearTimeout(dwellTimer)
    const dwell = ++dwellCount
    dwellTimer = setTimeout(() => {
      if (isFutureStale) regenerateFuture()
      else topUp()
      afterStreaming(() => {
        if (dwell !== dwellCount) return
        attention.prefetch()
        futureKnobs.preload()
      })
    }, DWELL_MS)
  }

  function afterStreaming(request: () => void) {
    stream.streaming().then(request)
  }

  function regenerateFuture() {
    isFutureStale = false
    restCount = shownCount ?? 0
    stream.regenerate(shownCount ?? 0, "steering changed", steering())
  }

  function steering(): Steering {
    return { leads: attention.leads(), controls: futureKnobs.controls() }
  }

  function scheduleTopUp() {
    if (topUpTimer !== undefined) return
    topUpTimer = setTimeout(() => {
      topUpTimer = undefined
      topUp()
    })
  }

  function topUp() {
    if (isRegenerationHeld || stream.activity().isGenerating || performance.now() < retryAt || isGroqCoolingDown()) return
    const words = countWords(stream.text)
    if (words - (shownCount ?? 0) >= BUFFER_WORDS) return
    stream.generate("buffer low", steering()).then(
      (outcome) => outcome === "done" && settleTopUp(words),
      (error) => (console.error(error), settleTopUp(words, true)),
    )
  }

  function settleTopUp(wordsBefore: number, hadError = false) {
    if (!hadError && countWords(stream.text) > wordsBefore) {
      retryMs = RETRY_MS
      retryAt = 0
      return scheduleTopUp()
    }
    const backoff = isGroqCoolingDown() ? 15000 : retryMs
    retryAt = performance.now() + backoff
    setTimeout(scheduleTopUp, backoff)
    retryMs = Math.min(retryMs * 2, MAX_RETRY_MS)
  }

  function prepareWords() {
    const text = stream.text
    if (prepared?.text !== text) prepared = { text, layout: prepareWithSegments(text, style.font) }
    return prepared.layout
  }

  function pointerTargets(): PointerTarget[] {
    const leads = attention.leads()
    return [
      { rects: [handle.getBoundingClientRect()], pad: 5, wake: handle, label: () => `<b>${shownCount ?? 0}</b> words` },
      ...Array.from(container.querySelectorAll<HTMLElement>(".future")).map((knob) => ({ rects: [knob.getBoundingClientRect()], pad: 5 })),
      ...attention.spans().map(({ phrase }, i) => ({
        rects: clientRectsOf(phrase),
        pad: 3,
        label: () => {
          const { relevance: value, isMeasuring } = relevance.relevanceOf(leads[i])
          return isMeasuring ? "box <b>··</b>" : value === undefined ? "box" : `box <b>${value >= 1 ? "1.0" : value.toFixed(2).replace(/^0/, "")}</b>`
        },
      })),
      { rects: [modeToggle.getBoundingClientRect()], pad: TRAY_PAD_PX, isHotOnHover: true, wake: modeToggle },
      { rects: [soundToggle.getBoundingClientRect()], pad: TRAY_PAD_PX, isHotOnHover: true, wake: soundToggle },
      { rects: [extraLink.getBoundingClientRect()], pad: TRAY_PAD_PX, isHotOnHover: true, wake: extraLink },
    ]
  }

  function clientRectsOf({ start, end }: Span) {
    const range = document.createRange()
    range.setStart(...domPointAt(element, start))
    range.setEnd(...domPointAt(element, end))
    return Array.from(range.getClientRects()).filter(({ width }) => width > 0)
  }

  function zoneAt(target: Element, x: number, y: number): Zone {
    if (target.closest("#cx-dashboard-view, #cx-auth-page, dialog, .cx-modal, .cx-modal-overlay") || !target.closest("#cx-cockpit-view")) {
      return "other"
    }
    const cRect = container.getBoundingClientRect()
    const point = { x: x - cRect.left, y: y - cRect.top }
    if (attention.isDragging()) return "box"
    if (target.closest(".knob, button, a, #tray, dialog, header")) return "other"
    if (isAhead(caretAt(point, metricsOf()), caret)) return "ahead"
    if (!target.closest("#text")) return "other"
    return attention.isOverBox({ x: x + scrollX, y: y + scrollY }) ? "box" : "text"
  }

  function caretBoxAt(x: number, y: number) {
    const position = document.caretPositionFromPoint(x, y)
    if (!position || !element.contains(position.offsetNode)) return
    const range = document.createRange()
    range.setStart(position.offsetNode, position.offset)
    const rect = range.getBoundingClientRect()
    return new DOMRect(rect.x, rect.y, 0, parseFloat(style.lineHeight))
  }

  function caretBoxOf(node: Node, offset: number) {
    const range = document.createRange()
    range.setStart(node, offset)
    const rect = range.getClientRects()[0] ?? range.getBoundingClientRect()
    const { top } = element.getBoundingClientRect()
    const lineHeight = parseFloat(style.lineHeight)
    const textTop = top + parseFloat(style.paddingTop)
    const line = Math.floor((rect.top + rect.height / 2 - textTop) / lineHeight)
    return new DOMRect(rect.left, textTop + line * lineHeight, 0, lineHeight)
  }

  function selectionPreview(): SelectionPreview | undefined {
    const selection = getSelection()
    if (!selection?.rangeCount || selection.isCollapsed || !selection.anchorNode || !selection.focusNode || !element.contains(selection.anchorNode)) return
    const range = selection.getRangeAt(0)
    const start = textOffsetOf(element, range.startContainer, range.startOffset)
    const end = textOffsetOf(element, range.endContainer, range.endOffset)
    const words = wordSpans(shownText)
    const first = words.findIndex((word) => word.end > start)
    const last = words.findLastIndex((word) => word.start < end)
    return {
      anchor: caretBoxOf(selection.anchorNode, selection.anchorOffset),
      focus: caretBoxOf(selection.focusNode, selection.focusOffset),
      words: first === -1 || last < first ? [] : clientRectsOf({ start: words[first].start, end: words[last].end }),
    }
  }

  function aimAt(x: number, y: number): Aim {
    const cRect = container.getBoundingClientRect()
    const width = element.getBoundingClientRect().width
    const target = caretAt({ x: x - cRect.left, y: y - cRect.top }, metricsOf())
    const lines = layoutLines(prepareWords(), { line: target.line, x: Math.min(target.x, width) }, width)
    const knob = handle.getBoundingClientRect()
    return {
      gap: countWords(lines.join(" ")) - (shownCount ?? 0),
      tip: tipRect(),
      knob: { x: knob.x + knob.width / 2, y: knob.y + knob.height / 2 },
    }
  }

  function tipRect() {
    const caret = caretAfterWords(shownCount ?? 0)
    return caret && lastWordRect(layoutLines(prepareWords(), caret, element.getBoundingClientRect().width))
  }

  function lastWordRect(lines: string[]) {
    const index = lines.findLastIndex((line) => line.trim())
    if (index === -1) return
    const line = lines[index].trimEnd()
    const word = line.slice(line.lastIndexOf(" ") + 1)
    const { left, top } = element.getBoundingClientRect()
    const lineHeight = parseFloat(style.lineHeight)
    const x = left + measure.measureText(line.slice(0, line.length - word.length)).width
    return new DOMRect(x, top + parseFloat(style.paddingTop) + index * lineHeight, measure.measureText(word).width, lineHeight)
  }

  function pullToward(_x: number, _y: number, words: number) {
    const next = caretAfterWords((shownCount ?? 0) + words)
    if (!next) return
    const before = shownCount
    const point = pointAt(next, metricsOf())
    moveTo(point)
    soundWordsCrossed(before, point)
  }

  function caretAfterWords(count: number): Caret | undefined {
    const width = element.getBoundingClientRect().width
    const layout = prepareWords()
    let cursor
    let seen = 0
    let lastCaret: Caret = { line: 0, x: 0 }
    for (let line = 0; ; line++) {
      const next = layoutNextLine(layout, width, cursor)
      if (!next) {
        // Clamps to the exact end of text instead of returning undefined
        return lastCaret
      }
      const words = countWords(next.text)
      const lineWidth = Math.min(width, measure.measureText(next.text.trimEnd()).width + 4)
      lastCaret = { line, x: lineWidth }
      if (seen + words >= count) {
        const wordsOnLine = Math.max(0, count - seen)
        const linePrefix = firstWords(next.text, wordsOnLine)
        return { line, x: Math.min(width, measure.measureText(linePrefix).width + 4) }
      }
      seen += words
      cursor = next.end
    }
  }

  function refreshRail() {
    railFrame ??= requestAnimationFrame(() => {
      railFrame = undefined
      const leads = attention.leads()
      relevance.update(story, leads)
      const cRect = container.getBoundingClientRect()
      const { left, top } = element.getBoundingClientRect()
      railElement.style.translate = `${left - cRect.left - railElement.offsetWidth - RAIL_GAP_PX}px ${top - cRect.top + parseFloat(style.paddingTop)}px`
      rail.show({
        lines: lineSpansOf(story.content),
        boxes: attention.spans().map((spans, i) => ({ ...spans, ...relevance.relevanceOf(leads[i]) })),
        connection: connections.current(),
      })
    })
  }

  function lineSpansOf(content: string): Span[] {
    let start = 0
    return content.split("\n").map((line) => {
      const span = { start, end: start + line.length }
      start = span.end + 1
      return span
    })
  }

  function soundWordsCrossed(before: number | undefined, point: Point) {
    const now = performance.now()
    const speed = lastDrag ? Math.hypot(point.x - lastDrag.point.x, point.y - lastDrag.point.y) / Math.max(1, now - lastDrag.at) / DRAG_SPEED_FULL : 0
    lastDrag = { point, at: now }
    if (before !== undefined && shownCount !== undefined && shownCount !== before)
      sounds.word(Math.sign(shownCount - before), Math.abs(shownCount - before), speed, point.x)
  }

  function showSoundToggle() {
    const isOn = isSoundOn()
    soundToggle.setAttribute("aria-pressed", `${isOn}`)
    soundToggle.querySelector("b")!.textContent = isOn ? "on" : "off"
  }

  function metricsOf(): TextMetrics {
    const cRect = container.getBoundingClientRect()
    const { left, top } = element.getBoundingClientRect()
    return {
      left: left - cRect.left,
      top: top - cRect.top + parseFloat(style.paddingTop),
      lineHeight: parseFloat(style.lineHeight),
    }
  }

  // Controller Public API
  return {
    loadProject(project: ScriptProject) {
      stream.load(project.scriptText, true)
      invalidateFuture()
      futureKnobs.clear()
      requestAnimationFrame(() => {
        render()
        const wordTotal = countWords(project.scriptText)
        const endCaret = caretAfterWords(wordTotal)
        if (endCaret) {
          moveTo(pointAt(endCaret, metricsOf()))
        }
        element.focus()
      })
    },

    writeBeat(beatText: string, placement: "cursor" | "end") {
      const beat = beatText.trim()
      if (!beat) return

      let updatedScript = ""
      let targetWordPosition = 0

      if (placement === "cursor") {
        const totalWords = countWords(stream.text)
        const currentShown = Math.min(shownCount ?? totalWords, totalWords)
        const prefix = firstWords(stream.text, currentShown).trimEnd()
        const remainder = stream.text.slice(prefix.length).trimStart()
        updatedScript = `${prefix}\n\n${beat}\n\n${remainder}`.trim()
        targetWordPosition = currentShown + countWords(beat)
      } else {
        updatedScript = `${stream.text.trimEnd()}\n\n${beat}\n`.trim()
        targetWordPosition = countWords(updatedScript)
      }

      stream.load(updatedScript, true)
      saveCurrentProjectContent(updatedScript, getActiveWorld())
      invalidateFuture()
      futureKnobs.clear()

      options.onSaveIndicator?.("Beat inserted & saved")
      setTimeout(() => options.onSaveIndicator?.(""), 2500)
      options.onProjectUpdated?.(updatedScript)

      requestAnimationFrame(() => {
        render()
        const endCaret = caretAfterWords(targetWordPosition)
        if (endCaret) {
          moveTo(pointAt(endCaret, metricsOf()))
        }
      })
    },

    saveProjectNow() {
      if (stream.text) {
        saveCurrentProjectContent(stream.text, getActiveWorld())
        options.onSaveIndicator?.("Saved")
        setTimeout(() => options.onSaveIndicator?.(""), 2000)
        options.onProjectUpdated?.(stream.text)
      }
    },

    refreshWorld() {
      invalidateFuture()
      futureKnobs.clear()
    },

    destroy() {
      clearTimeout(autoSaveTimer)
      clearTimeout(restTimer)
      clearTimeout(dwellTimer)
      clearTimeout(topUpTimer)
      if (railFrame) cancelAnimationFrame(railFrame)
      window.removeEventListener("resize", resizeListener)
      soundToggle.removeEventListener("click", soundListener)
      handle.removeEventListener("dblclick", dblClickListener)
      handle.removeEventListener("pointerenter", pointerEnterListener)
      handle.removeEventListener("pointerdown", pointerDownListener)
      delete document.documentElement.dataset.cursor
    },
  }
}
