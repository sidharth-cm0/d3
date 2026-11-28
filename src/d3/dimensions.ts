import type { Dimension, DimensionSource } from "../text/dimension.ts"
import { getActiveWorld, type WorldState } from "./world.ts"

export function createScreenplayCatalog(world: WorldState = getActiveWorld()): Dimension[] {
  const characterNames = Object.values(world.characters).map((c) => c.name)

  return [
    { name: "tension", kind: "scale", low: "simmering cold war", high: "explosive confrontation" },
    { name: "mode", kind: "choice", options: ["snappy dialogue", "physical action", "visual subtext"] },
    { name: "focus", kind: "choice", options: characterNames },
    { name: "subtext", kind: "scale", low: "guarded deception", high: "raw candor" },
    { name: "pacing", kind: "scale", low: "slow burn dread", high: "urgent crisis" },
    { name: "fortune", kind: "scale", low: "worsens", high: "breakthrough" },
  ]
}

export const liveScreenplayDimension: DimensionSource = async function* (context, signal) {
  const catalog = createScreenplayCatalog(getActiveWorld())
  const takenNames = context.taken.map(({ name }) => name.toLowerCase())
  const free = catalog.filter(({ name }) => !takenNames.includes(name.toLowerCase()))

  for (const dim of free) {
    if (signal.aborted) return
    yield dim
  }
}
