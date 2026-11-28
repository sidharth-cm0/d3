// D3 Story Lab — Cinematic Director Store
// Connects 2D UI interactions (Tension Knob, Character dossiers, Beat injection)
// directly to the 3D Mecha's bone kinematics, camera, and environment.

export type CharacterId = "kane" | "solomon" | "aria"

export interface DirectorState {
  // Scene 03: Cockpit Steering
  tension: number // 0..100
  pacing: number // 0..100
  characterFocus: CharacterId
  vectorAngle: number // degrees

  // Scene 04: Cast & World Lab
  activeCharacter: CharacterId

  // Scene 05: Author Agency
  isTypingBeat: boolean
  lastTypedTime: number
  branchCount: number

  // Scene 06: Intelligence Layer
  activeTier: "gemini" | "groq"
  isStreaming: boolean

  // Scroll & Scene Coordination
  activeScene: number
  sceneProgress: number
}

type Listener = (state: DirectorState) => void

class DirectorStore {
  private state: DirectorState = {
    tension: 72,
    pacing: 65,
    characterFocus: "kane",
    vectorAngle: 45,
    activeCharacter: "kane",
    isTypingBeat: false,
    lastTypedTime: 0,
    branchCount: 1,
    activeTier: "gemini",
    isStreaming: true,
    activeScene: 0,
    sceneProgress: 0,
  }

  private listeners: Set<Listener> = new Set()

  public getState(): DirectorState {
    return this.state
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  private notify() {
    this.listeners.forEach((listener) => listener(this.state))
  }

  public setTension(tension: number, vectorAngle: number) {
    this.state.tension = tension
    this.state.vectorAngle = vectorAngle
    this.notify()
  }

  public setPacing(pacing: number) {
    this.state.pacing = pacing
    this.notify()
  }

  public setCharacterFocus(focus: CharacterId) {
    this.state.characterFocus = focus
    this.state.activeCharacter = focus
    this.notify()
  }

  public setActiveCharacter(charId: CharacterId) {
    this.state.activeCharacter = charId
    this.state.characterFocus = charId
    this.notify()
  }

  public triggerTypingBeat() {
    this.state.isTypingBeat = true
    this.state.lastTypedTime = performance.now()
    this.state.branchCount += 1
    this.notify()

    setTimeout(() => {
      this.state.isTypingBeat = false
      this.notify()
    }, 2800)
  }

  public setActiveTier(tier: "gemini" | "groq") {
    this.state.activeTier = tier
    this.notify()
  }

  public updateScroll(scene: number, progress: number) {
    this.state.activeScene = scene
    this.state.sceneProgress = progress
    this.notify()
  }
}

export const directorStore = new DirectorStore()

