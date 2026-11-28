import React, { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js"
import { directorStore, type CharacterId } from "../directorStore"

export type MechaAnimationName =
  | "power_on"
  | "idle"
  | "ascend"
  | "build"
  | "scan"
  | "overdrive"
  | "neural_calibrate"
  | "command_survey"
  | "descent"

export interface SectionChoreography {
  id: string
  anim: MechaAnimationName
  label: string
  shortLabel: string
  desc: string
  camPosStart: [number, number, number]
  camPosEnd: [number, number, number]
  camLookAtStart: [number, number, number]
  camLookAtEnd: [number, number, number]
  yStart: number
  yEnd: number
  rotXStart: number
  rotXEnd: number
  rotYStart: number
  rotYEnd: number
  scaleStart: number
  scaleEnd: number
}

export interface TransitionActionSequence {
  id: string
  name: string
  actionName: MechaAnimationName
  label: string
  shortLabel: string
  desc: string
}

export const TRANSITION_ACTIONS: TransitionActionSequence[] = [
  {
    id: "trans_01_02",
    name: "SEQ_01_BOOT",
    actionName: "power_on",
    label: "01 > 02 // SYSTEM BOOT SURGE",
    shortLabel: "01>02 BOOT",
    desc: "OPTICAL AWAKENING & CHASSIS POWER-ON",
  },
  {
    id: "trans_02_03",
    name: "SEQ_02_TRANSFORM",
    actionName: "build",
    label: "02 > 03 // VECTOR ARM DEPLOYMENT",
    shortLabel: "02>03 DEPLOY",
    desc: "FULL CHASSIS EXPANSION & STEERING ARM REACH",
  },
  {
    id: "trans_03_04",
    name: "SEQ_03_RECON_SCAN",
    actionName: "scan",
    label: "03 > 04 // DIRECTORIAL RECON LOCK",
    shortLabel: "03>04 LOCK-ON",
    desc: "TACTICAL STANCE & CHARACTER TARGET AIM",
  },
  {
    id: "trans_04_05",
    name: "SEQ_04_OVERDRIVE",
    actionName: "overdrive",
    label: "04 > 05 // PRECISION HAND CALIBRATION",
    shortLabel: "04>05 TYPING",
    desc: "LEFT ARM DEPLOYMENT & FINGER ARTICULATION",
  },
  {
    id: "trans_05_06",
    name: "SEQ_05_NEURAL_SURGE",
    actionName: "neural_calibrate",
    label: "05 > 06 // NEURAL LEVITATION SURGE",
    shortLabel: "05>06 NEURAL",
    desc: "ZERO-G LEVITATION & FULL WINGSPAN FLARE",
  },
  {
    id: "trans_06_07",
    name: "SEQ_06_COMMAND_DROP",
    actionName: "command_survey",
    label: "06 > 07 // TACTICAL COMMAND TOUCHDOWN",
    shortLabel: "06>07 COMMAND",
    desc: "GROUNDED EXECUTIVE SURVEY & ARM BRACE",
  },
  {
    id: "trans_07_08",
    name: "SEQ_07_HYPERSONIC_LAUNCH",
    actionName: "ascend",
    label: "07 > 08 // HYPERSONIC ORBITAL ASCENT",
    shortLabel: "07>08 LAUNCH",
    desc: "THRUSTER CROUCH & SUPERSONIC ASCENT",
  },
]

export const SCENES: SectionChoreography[] = [
  {
    id: "hero",
    anim: "power_on",
    label: "01 // INITIALIZATION",
    shortLabel: "HELMET",
    desc: "OPTICAL AWAKENING & HELMET PUSH-IN",
    camPosStart: [0.0, 0.28, 2.05],
    camPosEnd: [0.0, 0.22, 1.5],
    camLookAtStart: [0.0, 0.22, 0.0],
    camLookAtEnd: [0.0, 0.22, 0.0],
    yStart: 0.0,
    yEnd: 0.0,
    rotXStart: 0.0,
    rotXEnd: 0.0,
    rotYStart: 0.0,
    rotYEnd: 0.0,
    scaleStart: 1.0,
    scaleEnd: 1.04,
  },
  {
    id: "philosophy",
    anim: "build",
    label: "02 // SYSTEM INITIALIZATION",
    shortLabel: "TELEMETRY",
    desc: "3/4 ORBIT // DIAGNOSTIC SWEEP & CHASSIS FLARE",
    camPosStart: [0.0, 0.22, 1.5],
    camPosEnd: [0.85, -0.1, 3.1],
    camLookAtStart: [0.0, 0.22, 0.0],
    camLookAtEnd: [0.0, -0.25, 0.0],
    yStart: 0.0,
    yEnd: -0.04,
    rotXStart: 0.0,
    rotXEnd: 0.0,
    rotYStart: 0.0,
    rotYEnd: -0.18,
    scaleStart: 1.04,
    scaleEnd: 0.98,
  },
  {
    id: "cockpit",
    anim: "idle",
    label: "03 // NARRATIVE COCKPIT",
    shortLabel: "COCKPIT",
    desc: "FULL-BODY REVEAL // LEFT ARM REACHES FOR VECTOR KNOB",
    camPosStart: [0.85, -0.1, 3.1],
    camPosEnd: [0.55, -0.45, 4.6],
    camLookAtStart: [0.0, -0.25, 0.0],
    camLookAtEnd: [0.15, -0.65, 0.0],
    yStart: -0.04,
    yEnd: -0.04,
    rotXStart: 0.0,
    rotXEnd: 0.02,
    rotYStart: -0.18,
    rotYEnd: 0.08,
    scaleStart: 0.98,
    scaleEnd: 0.96,
  },
  {
    id: "cast",
    anim: "scan",
    label: "04 // CAST & WORLD LAB",
    shortLabel: "CAST LAB",
    desc: "TACTICAL LOCK-ON // RIGHT ARM AIMS AT CHARACTER NODES",
    camPosStart: [0.55, -0.45, 4.6],
    camPosEnd: [-0.85, -0.42, 4.4],
    camLookAtStart: [0.15, -0.65, 0.0],
    camLookAtEnd: [0.15, -0.62, 0.0],
    yStart: -0.04,
    yEnd: -0.04,
    rotXStart: 0.02,
    rotXEnd: 0.03,
    rotYStart: 0.08,
    rotYEnd: 0.18,
    scaleStart: 0.96,
    scaleEnd: 0.98,
  },
  {
    id: "agency",
    anim: "overdrive",
    label: "05 // AUTHOR AGENCY",
    shortLabel: "HAND SHOT",
    desc: "CLOSE-UP MECHANICAL HAND // KINETIC TYPING CASCADE",
    camPosStart: [-0.85, -0.42, 4.4],
    camPosEnd: [0.68, -0.28, 1.95],
    camLookAtStart: [0.15, -0.62, 0.0],
    camLookAtEnd: [0.42, -0.32, 0.28],
    yStart: -0.04,
    yEnd: -0.04,
    rotXStart: 0.03,
    rotXEnd: 0.02,
    rotYStart: 0.18,
    rotYEnd: -0.1,
    scaleStart: 0.98,
    scaleEnd: 0.98,
  },
  {
    id: "intelligence",
    anim: "neural_calibrate",
    label: "06 // INTELLIGENCE ENGINE",
    shortLabel: "AI ENGINE",
    desc: "ZERO-G LEVITATION // DUAL-TIER CONDUIT SURGE",
    camPosStart: [0.68, -0.28, 1.95],
    camPosEnd: [0.0, -0.35, 5.8],
    camLookAtStart: [0.42, -0.32, 0.28],
    camLookAtEnd: [0.0, -0.65, 0.0],
    yStart: -0.04,
    yEnd: 0.12,
    rotXStart: 0.02,
    rotXEnd: -0.03,
    rotYStart: -0.1,
    rotYEnd: 0.0,
    scaleStart: 0.98,
    scaleEnd: 1.0,
  },
  {
    id: "studio",
    anim: "command_survey",
    label: "07 // STUDIO HUB",
    shortLabel: "STUDIO",
    desc: "EXECUTIVE COMMAND STANCE // 3D ARCHITECTURAL SURVEY",
    camPosStart: [0.0, -0.35, 5.8],
    camPosEnd: [1.1, -0.48, 4.9],
    camLookAtStart: [0.0, -0.65, 0.0],
    camLookAtEnd: [-0.2, -0.68, 0.0],
    yStart: 0.12,
    yEnd: -0.04,
    rotXStart: -0.03,
    rotXEnd: 0.02,
    rotYStart: 0.0,
    rotYEnd: -0.24,
    scaleStart: 1.0,
    scaleEnd: 0.96,
  },
  {
    id: "final-cta",
    anim: "ascend",
    label: "08 // FINAL DIRECTORIAL SEQUENCE",
    shortLabel: "LAUNCH",
    desc: "HYPERSONIC THRUSTER LAUNCH // VERMILION BACKLIGHT",
    camPosStart: [1.1, -0.48, 4.9],
    camPosEnd: [0.0, -1.55, 3.8],
    camLookAtStart: [-0.2, -0.68, 0.0],
    camLookAtEnd: [0.0, -0.15, 0.0],
    yStart: -0.04,
    yEnd: 0.22,
    rotXStart: 0.02,
    rotXEnd: -0.12,
    rotYStart: -0.24,
    rotYEnd: 0.0,
    scaleStart: 0.96,
    scaleEnd: 1.1,
  },
]

interface MechaPose {
  hipsY: number
  spinePitch: number
  spineYaw: number
  spineRoll: number
  headPitch: number
  headYaw: number
  lShoulderPitch: number
  lShoulderRoll: number
  lElbow: number
  lWrist: number
  rShoulderPitch: number
  rShoulderRoll: number
  rElbow: number
  rWrist: number
  thighPitch: number
  kneeBend: number
  hornFlare: number
}

const ZERO_POSE: MechaPose = {
  hipsY: 0,
  spinePitch: 0,
  spineYaw: 0,
  spineRoll: 0,
  headPitch: 0,
  headYaw: 0,
  lShoulderPitch: 0,
  lShoulderRoll: 0,
  lElbow: 0,
  lWrist: 0,
  rShoulderPitch: 0,
  rShoulderRoll: 0,
  rElbow: 0,
  rWrist: 0,
  thighPitch: 0,
  kneeBend: 0,
  hornFlare: 0,
}

const POSE_KEYS = Object.keys(ZERO_POSE) as (keyof MechaPose)[]

// All poses start from the crisp STANDING rest pose (power_on t=0) and use verified world-space signs:
// - Pitch (+X): + = lean/nod forward, - = arch back / raise arm forward / raise thigh forward
// - Yaw (+Y): + = turn toward mecha's left (screen right), - = turn toward mecha's right (screen left)
// - Roll (+Z): + = raise left arm outward, - = raise right arm outward
const SCENE_POSES: MechaPose[] = [
  // 0: Hero — Standing tall, slight proud chest lift
  { ...ZERO_POSE, spinePitch: -0.04, headPitch: 0.02, lShoulderRoll: 0.08, rShoulderRoll: -0.08, lElbow: -0.12, rElbow: -0.12 },
  // 1: Philosophy — Diagnostic calibration: arms flared out, chest open, slight athletic knee bend
  { ...ZERO_POSE, hipsY: -0.04, spinePitch: -0.05, lShoulderRoll: 0.36, rShoulderRoll: -0.36, lElbow: -0.25, rElbow: -0.25, thighPitch: -0.12, kneeBend: 0.22, hornFlare: 0.1 },
  // 2: Cockpit — Left arm reaches forward to steer vector knob, torso leans in
  { ...ZERO_POSE, hipsY: -0.03, spinePitch: 0.12, spineYaw: -0.14, headPitch: 0.08, headYaw: -0.16, lShoulderPitch: -0.95, lShoulderRoll: 0.14, lElbow: -0.55, rShoulderPitch: 0.1, rShoulderRoll: -0.14, rElbow: -0.35, thighPitch: -0.1, kneeBend: 0.18 },
  // 3: Cast Lab — Athletic tactical stance, right arm raised aiming forward toward character nodes
  { ...ZERO_POSE, hipsY: -0.08, spinePitch: 0.08, spineYaw: 0.14, rShoulderPitch: -0.88, rShoulderRoll: -0.12, rElbow: -0.38, lShoulderPitch: 0.18, lShoulderRoll: 0.18, lElbow: -0.65, thighPitch: -0.22, kneeBend: 0.4 },
  // 4: Author Agency — Left arm raised & folded into view for close-up typing hand shot
  { ...ZERO_POSE, spinePitch: 0.08, spineYaw: 0.1, headPitch: 0.22, headYaw: 0.12, lShoulderPitch: -0.78, lShoulderRoll: 0.06, lElbow: -0.92, rShoulderRoll: -0.1, rElbow: -0.35, thighPitch: -0.08, kneeBend: 0.14 },
  // 5: Intelligence Engine — Zero-G levitation, both arms spread wide, head tilted skyward
  { ...ZERO_POSE, hipsY: 0.28, spinePitch: -0.12, headPitch: -0.18, lShoulderPitch: -0.22, lShoulderRoll: 0.62, lElbow: -0.28, rShoulderPitch: -0.22, rShoulderRoll: -0.62, rElbow: -0.28, thighPitch: 0.14, kneeBend: 0.28, hornFlare: 0.18 },
  // 6: Studio Hub — Executive grounded stance, forearms braced
  { ...ZERO_POSE, hipsY: -0.04, spinePitch: -0.05, lShoulderPitch: -0.18, lShoulderRoll: 0.16, lElbow: -0.72, rShoulderPitch: -0.18, rShoulderRoll: -0.16, rElbow: -0.72, thighPitch: -0.1, kneeBend: 0.18 },
  // 7: Final CTA — Thruster launch ascent: arms swept back like wings, chest arched up
  { ...ZERO_POSE, hipsY: 0.35, spinePitch: -0.18, headPitch: -0.24, lShoulderPitch: 0.52, lShoulderRoll: 0.38, lElbow: -0.2, rShoulderPitch: 0.52, rShoulderRoll: -0.38, rElbow: -0.2, thighPitch: 0.2, kneeBend: 0.16, hornFlare: 0.22 },
]

function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt))
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

const _pWQ = new THREE.Quaternion()
const _bWQ = new THREE.Quaternion()
const _wDelta = new THREE.Quaternion()

/**
 * Applies an exact world-space rotation around `worldAxis` to `bone` without
 * accumulating across frames (caller resets to rest pose before applying) and
 * immediately updates the bone's world matrix so child bones stay aligned.
 */
function applyWorldRotation(bone: THREE.Bone | null, worldAxis: THREE.Vector3, angle: number): void {
  if (!bone || Math.abs(angle) < 1e-5) return
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_pWQ)
  } else {
    _pWQ.identity()
  }
  bone.getWorldQuaternion(_bWQ)
  _wDelta.setFromAxisAngle(worldAxis, angle)
  bone.quaternion.copy(_pWQ.invert().multiply(_wDelta).multiply(_bWQ))
  bone.updateMatrixWorld(true)
}

function createHazardStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext("2d")!

  ctx.fillStyle = "#000000ff"
  ctx.fillRect(0, 0, 1024, 1024)

  ctx.fillStyle = "#000000ff"
  for (let i = 0; i < 1024; i += 256) {
    ctx.fillRect(i, 0, 4, 1024)
    ctx.fillRect(0, i, 1024, 4)
  }

  ctx.strokeStyle = "#121317"
  ctx.lineWidth = 26
  const step = 64

  for (let x = -1024; x < 2048; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 1024, 1024)
    ctx.stroke()
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.04)"
  for (let i = 0; i < 3000; i++) {
    const rx = Math.random() * 1024
    const ry = Math.random() * 1024
    ctx.fillRect(rx, ry, 2, 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(2, 2)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

export const MechaCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const halftoneRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const progressTextRef = useRef<HTMLSpanElement>(null)
  const scrubHeaderPctRef = useRef<HTMLSpanElement>(null)

  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0)
  const [activeAnim, setActiveAnim] = useState<MechaAnimationName>("power_on")
  const [scrollDirection, setScrollDirection] = useState<string>("■ STATIONARY")
  const [telemetryStatus, setTelemetryStatus] = useState<string>("SYSTEM INITIALIZING...")
  const [scanWipeActive, setScanWipeActive] = useState<boolean>(false)
  const [actionSeqActive, setActionSeqActive] = useState<boolean>(false)
  const [activeActionLabel, setActiveActionLabel] = useState<string>("")
  const [activeActionIndex, setActiveActionIndex] = useState<number | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let width = window.innerWidth
    let height = window.innerHeight

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0x000000, 10, 32)

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(...SCENES[0].camPosStart)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.45
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    container.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 1.8))

    const keyLight = new THREE.DirectionalLight(0xffffff, 4.2)
    keyLight.position.set(3, 8, 6)
    scene.add(keyLight)

    const frontFillLight = new THREE.DirectionalLight(0xeef2fa, 3.2)
    frontFillLight.position.set(0, 1.5, 4.5)
    scene.add(frontFillLight)

    const rimLight1 = new THREE.DirectionalLight(0xffffff, 4.8)
    rimLight1.position.set(-5, 4, -3)
    scene.add(rimLight1)

    const rimLight2 = new THREE.DirectionalLight(0xd0d8e8, 3.2)
    rimLight2.position.set(5, 2, -2)
    scene.add(rimLight2)

    const fillLight = new THREE.DirectionalLight(0xb0bccf, 1.6)
    fillLight.position.set(2, -2, 4)
    scene.add(fillLight)

    const groundBounce = new THREE.DirectionalLight(0x323846, 1.0)
    groundBounce.position.set(0, -6, 1)
    scene.add(groundBounce)

    const vermilionBacklight = new THREE.DirectionalLight(0xff5a1f, 0.0)
    vermilionBacklight.position.set(0, -3, -4)
    scene.add(vermilionBacklight)

    const mechaGroup = new THREE.Group()
    scene.add(mechaGroup)

    // Bone references & captured standing rest pose (zero frame-to-frame accumulation)
    const allBones: THREE.Bone[] = []
    const restPositions = new Map<THREE.Bone, THREE.Vector3>()
    const restQuaternions = new Map<THREE.Bone, THREE.Quaternion>()

    let hipsBone: THREE.Bone | null = null
    let spine1Bone: THREE.Bone | null = null
    let spine2Bone: THREE.Bone | null = null
    let headBone: THREE.Bone | null = null
    let leftHornBone: THREE.Bone | null = null
    let rightHornBone: THREE.Bone | null = null
    let leftShoulderBone: THREE.Bone | null = null
    let leftElbowBone: THREE.Bone | null = null
    let leftWristBone: THREE.Bone | null = null
    let rightShoulderBone: THREE.Bone | null = null
    let rightElbowBone: THREE.Bone | null = null
    let rightWristBone: THREE.Bone | null = null
    let leftThighBone: THREE.Bone | null = null
    let leftCalfBone: THREE.Bone | null = null
    let rightThighBone: THREE.Bone | null = null
    let rightCalfBone: THREE.Bone | null = null
    const leftFingerBones: THREE.Bone[] = []

    let visorMaterial: THREE.MeshStandardMaterial | null = null
    let mechaRoot: THREE.Object3D | null = null
    const standingHipsBase = new THREE.Vector3()
    let hasCapturedRest = false

    // Continuous C1-smooth camera & root posture splines
    const camPosSpline = new THREE.CatmullRomCurve3(
      [
        ...SCENES.map((s) => new THREE.Vector3(...s.camPosStart)),
        new THREE.Vector3(...SCENES[SCENES.length - 1].camPosEnd),
      ],
      false,
      "catmullrom",
      0.5
    )
    const camLookSpline = new THREE.CatmullRomCurve3(
      [
        ...SCENES.map((s) => new THREE.Vector3(...s.camLookAtStart)),
        new THREE.Vector3(...SCENES[SCENES.length - 1].camLookAtEnd),
      ],
      false,
      "catmullrom",
      0.5
    )
    const postureSpline = new THREE.CatmullRomCurve3(
      [
        ...SCENES.map((s) => new THREE.Vector3(s.yStart, s.rotXStart, s.rotYStart)),
        new THREE.Vector3(
          SCENES[SCENES.length - 1].yEnd,
          SCENES[SCENES.length - 1].rotXEnd,
          SCENES[SCENES.length - 1].rotYEnd
        ),
      ],
      false,
      "catmullrom",
      0.5
    )
    const scaleWaypoints = [...SCENES.map((s) => s.scaleStart), SCENES[SCENES.length - 1].scaleEnd]

    // Environmental 3D Elements
    const gridHelper = new THREE.GridHelper(30, 40, 0xff5a1f, 0x1b1c24)
    gridHelper.position.y = -2.4
    scene.add(gridHelper)

    const dustCount = 180
    const dustPositions = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount * 3; i += 3) {
      dustPositions[i] = (Math.random() - 0.5) * 16
      dustPositions[i + 1] = (Math.random() - 0.5) * 14
      dustPositions[i + 2] = (Math.random() - 0.5) * 8
    }
    const dustGeom = new THREE.BufferGeometry()
    dustGeom.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3))
    const dustMat = new THREE.PointsMaterial({
      color: 0xd4dce8,
      size: 0.032,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    })
    const dustCloud = new THREE.Points(dustGeom, dustMat)
    scene.add(dustCloud)

    const emberCount = 220
    const emberPositions = new Float32Array(emberCount * 3)
    for (let i = 0; i < emberCount * 3; i += 3) {
      emberPositions[i] = (Math.random() - 0.5) * 10
      emberPositions[i + 1] = (Math.random() - 0.5) * 8
      emberPositions[i + 2] = (Math.random() - 0.5) * 6
    }
    const emberGeom = new THREE.BufferGeometry()
    emberGeom.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3))
    const emberMat = new THREE.PointsMaterial({
      color: 0xff5a1f,
      size: 0.045,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    })
    const emberCloud = new THREE.Points(emberGeom, emberMat)
    scene.add(emberCloud)

    const hudRingGroup = new THREE.Group()
    hudRingGroup.position.set(0, 0.22, 0)
    const hudRing1 = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 0.77, 48),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
    )
    const hudRing2 = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.07, 48),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.0, side: THREE.DoubleSide, wireframe: true })
    )
    hudRingGroup.add(hudRing1, hudRing2)
    scene.add(hudRingGroup)

    const splineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.2, 0.4, 0.5),
      new THREE.Vector3(-0.6, 1.2, 1.2),
      new THREE.Vector3(0.8, 0.2, 0.8),
      new THREE.Vector3(2.2, 0.9, 0.2),
    ])
    const splineGeom = new THREE.TubeGeometry(splineCurve, 40, 0.022, 8, false)
    const splineMat = new THREE.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0.0,
      wireframe: true,
    })
    const splineMesh = new THREE.Mesh(splineGeom, splineMat)
    scene.add(splineMesh)

    const characterNodeGroup = new THREE.Group()
    const nodeCoords: Record<CharacterId, [number, number, number]> = {
      kane: [-1.8, -0.45, 0.8],
      solomon: [0.0, 0.05, 0.4],
      aria: [1.8, -0.45, 0.8],
    }
    const nodeMeshes: { [key in CharacterId]?: THREE.Mesh } = {}
    ;(Object.keys(nodeCoords) as CharacterId[]).forEach((charId) => {
      const coord = nodeCoords[charId]
      const nMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshBasicMaterial({ color: 0xff5a1f, wireframe: true, transparent: true, opacity: 0.0 })
      )
      nMesh.position.set(...coord)
      nodeMeshes[charId] = nMesh
      characterNodeGroup.add(nMesh)
    })
    scene.add(characterNodeGroup)

    const laserPositions = new Float32Array(6 * 3)
    const laserGeom = new THREE.BufferGeometry()
    laserGeom.setAttribute("position", new THREE.BufferAttribute(laserPositions, 3))
    const laserMat = new THREE.LineBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.0, linewidth: 2 })
    const laserLines = new THREE.LineSegments(laserGeom, laserMat)
    scene.add(laserLines)

    const aiPipelineGroup = new THREE.Group()
    const geminiNode = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 0.45),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f, wireframe: true, transparent: true, opacity: 0.0 })
    )
    geminiNode.position.set(-1.8, 1.2, -0.5)
    const groqNode = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.4, 0.4),
      new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.0 })
    )
    groqNode.position.set(1.8, 1.2, -0.5)
    aiPipelineGroup.add(geminiNode, groqNode)
    scene.add(aiPipelineGroup)

    const typographyGroup = new THREE.Group()
    typographyGroup.position.set(0, 0.4, -4.8)
    const d3OutlinePoints = [
      new THREE.Vector3(-3.2, -1.8, 0), new THREE.Vector3(-3.2, 1.8, 0),
      new THREE.Vector3(-3.2, 1.8, 0), new THREE.Vector3(-1.8, 1.8, 0),
      new THREE.Vector3(-1.8, 1.8, 0), new THREE.Vector3(-1.2, 0.8, 0),
      new THREE.Vector3(-1.2, 0.8, 0), new THREE.Vector3(-1.2, -0.8, 0),
      new THREE.Vector3(-1.2, -0.8, 0), new THREE.Vector3(-1.8, -1.8, 0),
      new THREE.Vector3(-1.8, -1.8, 0), new THREE.Vector3(-3.2, -1.8, 0),
      new THREE.Vector3(1.2, 1.8, 0), new THREE.Vector3(3.0, 1.8, 0),
      new THREE.Vector3(3.0, 1.8, 0), new THREE.Vector3(2.2, 0.0, 0),
      new THREE.Vector3(2.2, 0.0, 0), new THREE.Vector3(1.6, 0.0, 0),
      new THREE.Vector3(2.2, 0.0, 0), new THREE.Vector3(3.0, -1.8, 0),
      new THREE.Vector3(3.0, -1.8, 0), new THREE.Vector3(1.2, -1.8, 0),
    ]
    const d3Geom = new THREE.BufferGeometry().setFromPoints(d3OutlinePoints)
    const d3Mat = new THREE.LineBasicMaterial({ color: 0x34343d, transparent: true, opacity: 0.0, linewidth: 2 })
    const d3Lines = new THREE.LineSegments(d3Geom, d3Mat)
    typographyGroup.add(d3Lines)
    scene.add(typographyGroup)

    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)

    const modelPath = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/mecha.glb`
    const hazardStripeTexture = createHazardStripeTexture()
    let isDisposed = false

    loader.load(
      modelPath,
      (gltf) => {
        if (isDisposed) return
        const root = gltf.scene
        mechaRoot = root

        // Evaluate `power_on` at t=0 so we capture the crisp STANDING pose (not the kneeling idle)
        if (gltf.animations && gltf.animations.length > 0) {
          const tempMixer = new THREE.AnimationMixer(root)
          const rawPowerOn = gltf.animations.find((a) => a.name === "power_on")
          if (rawPowerOn) {
            const act = tempMixer.clipAction(rawPowerOn)
            act.play()
            act.time = 0
            tempMixer.update(0)
          }
          tempMixer.stopAllAction()
        }
        root.updateMatrixWorld(true)

        const box = new THREE.Box3().setFromObject(root)
        const size = new THREE.Vector3()
        const center = new THREE.Vector3()
        box.getSize(size)
        box.getCenter(center)

        const maxDim = Math.max(size.x, size.y, size.z)
        const targetHeight = 4.2
        const normScale = targetHeight / (maxDim || 1)

        const modelWrapper = new THREE.Group()
        modelWrapper.scale.setScalar(normScale)
        // Offset Y slightly lower so head sits around +0.24 (matching Scene 01 helmet framing)
        root.position.set(-center.x, -center.y - size.y * 0.34, -center.z)
        modelWrapper.add(root)
        mechaGroup.add(modelWrapper)

        root.traverse((child) => {
          if ((child as THREE.Bone).isBone) {
            const b = child as THREE.Bone
            allBones.push(b)
            restPositions.set(b, b.position.clone())
            restQuaternions.set(b, b.quaternion.clone())

            if (b.name === "Hips_Jt") hipsBone = b
            else if (b.name === "Spine_1_Jt") spine1Bone = b
            else if (b.name === "Spine_2_Jt") spine2Bone = b
            else if (b.name === "Head_Jt") headBone = b
            else if (b.name === "Left_Horn_1_Jt") leftHornBone = b
            else if (b.name === "Right_Horn_1_Jt") rightHornBone = b
            else if (b.name === "Left_Shoulder_Jt") leftShoulderBone = b
            else if (b.name === "Left_Elbow_Jt") leftElbowBone = b
            else if (b.name === "Right_Shoulder_Jt") rightShoulderBone = b
            else if (b.name === "Right_Elbow_Jt") rightElbowBone = b
            else if (b.name === "Left_Thigh_Mec_Jt") leftThighBone = b
            else if (b.name === "Left_Calf_Jt") leftCalfBone = b
            else if (b.name === "Right_Thigh_Mec_Jt") rightThighBone = b
            else if (b.name === "Right_Calf_Jt") rightCalfBone = b
            else if (b.name === "Wrist_Jt") {
              let p: THREE.Object3D | null = b.parent
              while (p) {
                if (p.name === "Left_Elbow_Jt") {
                  leftWristBone = b
                  break
                }
                if (p.name === "Right_Elbow_Jt") {
                  rightWristBone = b
                  break
                }
                p = p.parent
              }
            } else if (
              b.name.includes("Left_Index") ||
              b.name.includes("Left_Middle") ||
              b.name.includes("Left_Anular") ||
              b.name.includes("Left_Pinky") ||
              b.name.includes("Left_Thumb")
            ) {
              leftFingerBones.push(b)
            }
          }

          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh
            mesh.castShadow = true
            mesh.receiveShadow = true
            mesh.frustumCulled = false

            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
            mats.forEach((rawMat) => {
              if (!rawMat) return
              const m = rawMat as THREE.MeshStandardMaterial
              m.transparent = false
              m.depthWrite = true
              m.opacity = 1
              m.alphaTest = 0

              const name = m.name || ""
              const meshName = mesh.name || ""

              if (name.includes("White")) {
                m.color = new THREE.Color(0xffffff)
                m.map = hazardStripeTexture
                m.roughness = 0.35
                m.metalness = 0.12
                m.emissive = new THREE.Color(0x000000)
                m.emissiveIntensity = 0
                m.toneMapped = true
                m.needsUpdate = true
              } else if (
                meshName === "MechaShape_10" ||
                (name.includes("MAT_Emissive") && meshName.includes("10"))
              ) {
                m.color = new THREE.Color("#181920")
                m.map = null
                m.roughness = 0.28
                m.metalness = 0.88
                m.emissive = new THREE.Color(0xff5a1f)
                m.emissiveIntensity = 0.85
                visorMaterial = m
                m.toneMapped = true
                m.needsUpdate = true
              } else {
                m.color = new THREE.Color("#20232b")
                m.map = null
                m.roughness = 0.38
                m.metalness = 0.72
                m.emissive = new THREE.Color(0x000000)
                m.emissiveIntensity = 0
                m.toneMapped = true
                m.needsUpdate = true
              }
            })
          }
        })

        if (hipsBone) standingHipsBase.copy(hipsBone.position)
        hasCapturedRest = true

        ;(window as unknown as { __mechaDebug?: unknown }).__mechaDebug = {
          scene,
          camera,
          mechaGroup,
          modelWrapper,
          root,
          renderer,
        }

        setIsLoading(false)
      },
      undefined,
      (err) => {
        if (isDisposed) return
        console.error("Failed to load mecha.glb:", err)
        setLoadError("Failed to initialize 3D mecha model")
        setIsLoading(false)
      }
    )

    // Cached Section Bounds
    interface SectionBound {
      id: string
      start: number
      end: number
    }
    let cachedBounds: SectionBound[] = []
    let cachedMaxScroll = 1

    const updateSectionBounds = () => {
      cachedBounds = SCENES.map((sec) => {
        const el = document.getElementById(sec.id)
        if (!el) return { id: sec.id, start: 0, end: 1000 }
        const top = el.offsetTop
        return { id: sec.id, start: top, end: top + el.offsetHeight }
      })
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    }
    updateSectionBounds()

    const resizeObserver = new ResizeObserver(() => updateSectionBounds())
    resizeObserver.observe(document.body)

    const computeTargetGlobalProgress = (scrollY: number): number => {
      if (cachedBounds.length === 0) return 0
      if (scrollY <= cachedBounds[0].start) return 0

      for (let i = 0; i < cachedBounds.length - 1; i++) {
        const curStart = cachedBounds[i].start
        const nextStart = cachedBounds[i + 1].start
        if (scrollY < nextStart) {
          const span = Math.max(1, nextStart - curStart)
          return i + THREE.MathUtils.clamp((scrollY - curStart) / span, 0, 1)
        }
      }

      const lastIdx = cachedBounds.length - 1
      const lastStart = cachedBounds[lastIdx].start
      const endTarget = Math.max(lastStart + 1, cachedMaxScroll)
      const frac = THREE.MathUtils.clamp((scrollY - lastStart) / (endTarget - lastStart), 0, 1)
      return lastIdx + frac
    }

    let mouseX = 0
    let mouseY = 0
    let targetMouseX = 0
    let targetMouseY = 0

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -(e.clientY / window.innerHeight) * 2 + 1
      targetMouseX = nx * 0.3
      targetMouseY = ny * 0.2
    }
    window.addEventListener("mousemove", onMouseMove, { passive: true })

    const onResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      updateSectionBounds()
    }
    window.addEventListener("resize", onResize)

    let lastScrollY = window.scrollY
    let smoothGlobalProgress = computeTargetGlobalProgress(lastScrollY)
    let lastSceneReported = -1
    let lastDirReported = "■ STATIONARY"
    let lastAnimReported: MechaAnimationName = "power_on"
    let lastActionActiveReported = false
    let lastActionIdxReported: number | null = null
    let lastTelemetryReported = "SYSTEM INITIALIZING..."
    let scanWipeTimer: number | null = null

    const curCamPos = new THREE.Vector3(...SCENES[0].camPosStart)
    const curCamLookAt = new THREE.Vector3(...SCENES[0].camLookAtStart)
    const tmpCamPos = new THREE.Vector3()
    const tmpCamLook = new THREE.Vector3()
    const tmpPosture = new THREE.Vector3()

    let curY = SCENES[0].yStart
    let curRotX = SCENES[0].rotXStart
    let curRotY = SCENES[0].rotYStart
    let curScale = SCENES[0].scaleStart
    let halftoneOpacity = 0

    const currentPose: MechaPose = { ...SCENE_POSES[0] }
    const targetPose: MechaPose = { ...SCENE_POSES[0] }

    const WORLD_X = new THREE.Vector3(1, 0, 0)
    const WORLD_Y = new THREE.Vector3(0, 1, 0)
    const WORLD_Z = new THREE.Vector3(0, 0, 1)

    const clock = new THREE.Clock()
    let rafId = 0

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.05)
      const time = clock.getElapsedTime()
      const director = directorStore.getState()

      const rawScrollY = window.scrollY
      const scrollDiff = rawScrollY - lastScrollY
      lastScrollY = rawScrollY

      let currentDir = lastDirReported
      if (scrollDiff > 1.0) currentDir = "▼ SCROLLING DOWN"
      else if (scrollDiff < -1.0) currentDir = "▲ SCROLLING UP"
      else if (Math.abs(scrollDiff) < 0.15) currentDir = "■ STATIONARY"

      if (currentDir !== lastDirReported) {
        lastDirReported = currentDir
        setScrollDirection(currentDir)
      }

      const targetG = computeTargetGlobalProgress(rawScrollY)
      smoothGlobalProgress = damp(smoothGlobalProgress, targetG, 11, delta)
      if (Math.abs(targetG - smoothGlobalProgress) < 0.0004) {
        smoothGlobalProgress = targetG
      }

      const activeIdx = Math.max(0, Math.min(SCENES.length - 1, Math.floor(smoothGlobalProgress)))
      const localProgress = THREE.MathUtils.clamp(smoothGlobalProgress - activeIdx, 0, 1)
      const activeScene = SCENES[activeIdx]

      if (activeIdx !== lastSceneReported) {
        if (lastSceneReported !== -1) {
          setScanWipeActive(true)
          if (scanWipeTimer) window.clearTimeout(scanWipeTimer)
          scanWipeTimer = window.setTimeout(() => setScanWipeActive(false), 450)
        }
        lastSceneReported = activeIdx
        setActiveSceneIdx(activeIdx)
      }

      if (activeScene.anim !== lastAnimReported) {
        lastAnimReported = activeScene.anim
        setActiveAnim(activeScene.anim)
      }

      directorStore.updateScroll(activeIdx, localProgress)

      let transitionTau = 0
      let actionSequenceWeight = 0
      let activeActionSeq: TransitionActionSequence | null = null
      let activeActionIdx: number | null = null

      if (activeIdx < 6 && localProgress >= 0.15 && localProgress <= 0.85) {
        transitionTau = (localProgress - 0.15) / 0.70
        const s = Math.sin(transitionTau * Math.PI)
        actionSequenceWeight = s * s
        activeActionSeq = TRANSITION_ACTIONS[activeIdx]
        activeActionIdx = activeIdx
      } else if (smoothGlobalProgress >= 6.15) {
        transitionTau = THREE.MathUtils.clamp((smoothGlobalProgress - 6.15) / (8.0 - 6.15), 0, 1)
        actionSequenceWeight = smoothstep(6.15, 7.0, smoothGlobalProgress)
        activeActionSeq = TRANSITION_ACTIONS[6]
        activeActionIdx = 6
      }

      const isActionVisible = activeActionSeq !== null && actionSequenceWeight > 0.05
      if (isActionVisible !== lastActionActiveReported) {
        lastActionActiveReported = isActionVisible
        setActionSeqActive(isActionVisible)
      }
      if (activeActionIdx !== lastActionIdxReported) {
        lastActionIdxReported = activeActionIdx
        setActiveActionIndex(isActionVisible ? activeActionIdx : null)
        setActiveActionLabel(isActionVisible && activeActionSeq ? activeActionSeq.label : "")
      }

      const nextTelemetry =
        isActionVisible && activeActionSeq
          ? `⚡ ${activeActionSeq.label} // ${activeActionSeq.desc}`
          : `${activeScene.label} // ${activeScene.desc}`

      if (nextTelemetry !== lastTelemetryReported) {
        lastTelemetryReported = nextTelemetry
        setTelemetryStatus(nextTelemetry)
      }

      const displayPct = Math.round((isActionVisible ? transitionTau : localProgress) * 100)
      if (progressBarRef.current) progressBarRef.current.style.width = `${displayPct}%`
      if (progressTextRef.current) {
        progressTextRef.current.textContent = isActionVisible ? `${displayPct}% [ACTION]` : `${displayPct}%`
      }
      if (scrubHeaderPctRef.current) {
        scrubHeaderPctRef.current.textContent = `SCRUBBING ${displayPct}%`
      }

      const targetHalftone = activeIdx === 4 ? 0.75 : 0.0
      halftoneOpacity = damp(halftoneOpacity, targetHalftone, 8, delta)
      if (halftoneRef.current) halftoneRef.current.style.opacity = halftoneOpacity.toFixed(3)

      // A. Continuous C1-Smooth Camera Choreography
      const splineT = THREE.MathUtils.clamp(smoothGlobalProgress / SCENES.length, 0, 1)
      camPosSpline.getPoint(splineT, tmpCamPos)
      camLookSpline.getPoint(splineT, tmpCamLook)

      if (activeActionIdx !== null && activeActionIdx < 6 && actionSequenceWeight > 0) {
        tmpCamPos.z -= 0.14 * actionSequenceWeight
      }

      curCamPos.lerp(tmpCamPos, 1 - Math.exp(-10 * delta))
      curCamLookAt.lerp(tmpCamLook, 1 - Math.exp(-10 * delta))
      camera.position.copy(curCamPos)
      camera.lookAt(curCamLookAt)

      // B. Root Kinematics
      postureSpline.getPoint(splineT, tmpPosture)
      const scaleIdx = Math.min(scaleWaypoints.length - 2, Math.floor(splineT * (scaleWaypoints.length - 1)))
      const scaleLocal = splineT * (scaleWaypoints.length - 1) - scaleIdx
      const targetScale = THREE.MathUtils.lerp(scaleWaypoints[scaleIdx], scaleWaypoints[scaleIdx + 1], scaleLocal)

      const isMobile = window.innerWidth < 768
      const mobileScaleFactor = isMobile ? 0.75 : 1.0

      mouseX = damp(mouseX, targetMouseX, 7, delta)
      mouseY = damp(mouseY, targetMouseY, 7, delta)

      curY = damp(curY, tmpPosture.x, 10, delta)
      curRotX = damp(curRotX, tmpPosture.y, 10, delta)
      curRotY = damp(curRotY, tmpPosture.z, 10, delta)
      curScale = damp(curScale, targetScale * mobileScaleFactor, 10, delta)

      const floatOffset = Math.sin(time * 1.6) * 0.015
      const floatRotZ = Math.cos(time * 1.1) * 0.005

      mechaGroup.position.set(0, curY + floatOffset, 0)
      mechaGroup.rotation.set(curRotX - mouseY * 0.1, curRotY + mouseX * 0.22, floatRotZ)
      mechaGroup.scale.setScalar(curScale)

      // C. Full-Body Standing Action State Machine (Reset -> Pose -> World-Axis Articulation)
      if (hasCapturedRest && mechaRoot) {
        // 1. Reset ALL 69 bones cleanly to standing rest pose (impossible to accumulate/spin!)
        for (let i = 0; i < allBones.length; i++) {
          const b = allBones[i]
          const rp = restPositions.get(b)
          const rq = restQuaternions.get(b)
          if (rp) b.position.copy(rp)
          if (rq) b.quaternion.copy(rq)
        }
        mechaRoot.updateMatrixWorld(true)

        // 2. Interpolate target pose across scenes smoothly
        const nextIdx = Math.min(SCENE_POSES.length - 1, activeIdx + 1)
        const blendU = smoothstep(0.15, 0.85, localProgress)
        const poseA = SCENE_POSES[activeIdx]
        const poseB = SCENE_POSES[nextIdx]

        for (const k of POSE_KEYS) {
          targetPose[k] = THREE.MathUtils.lerp(poseA[k], poseB[k], blendU)
        }

        // Subtle universal chest breathing
        const breath = Math.sin(time * 1.8)
        targetPose.spinePitch += breath * 0.02
        targetPose.lShoulderRoll += breath * 0.015
        targetPose.rShoulderRoll -= breath * 0.015

        // 3. Layer scene-specific live mechanical actions
        if (activeIdx === 0) {
          // Scene 01: Awakening — head lifts smoothly from bowed boot-up and tracks cursor
          const bootBow = (1 - smoothstep(0.0, 0.65, localProgress)) * 0.2
          targetPose.headPitch += bootBow - mouseY * 0.15
          targetPose.headYaw += mouseX * 0.25
        } else if (activeIdx === 1) {
          // Scene 02: 360° Diagnostic sweep — bounded ±16° radar scan
          targetPose.spineYaw += Math.sin(time * 1.1) * 0.14
          targetPose.headYaw += Math.sin(time * 1.1 + 0.3) * 0.22
          targetPose.lShoulderRoll += Math.sin(time * 2.0) * 0.06
          targetPose.rShoulderRoll -= Math.sin(time * 2.0) * 0.06
        } else if (activeIdx === 2) {
          // Scene 03: Cockpit — left arm reaches and turns the vector knob
          const dial = Math.sin(time * 2.4)
          targetPose.lElbow += dial * 0.08
          targetPose.lWrist += dial * 0.25
          targetPose.headYaw += mouseX * 0.14
        } else if (activeIdx === 3) {
          // Scene 04: Cast Lab — right arm & torso pivot smoothly to aim at active character node
          const aimYaw =
            director.activeCharacter === "kane" ? -0.34 : director.activeCharacter === "aria" ? 0.34 : 0.0
          targetPose.spineYaw += aimYaw * 0.5
          targetPose.headYaw += aimYaw * 0.65
          targetPose.rShoulderRoll += aimYaw * 0.35
          targetPose.rElbow += Math.sin(time * 2.2) * 0.06
        } else if (activeIdx === 4) {
          // Scene 05: Author Agency — wrist micro-motion during typing
          const beatBoost = director.isTypingBeat ? 1.0 : 0.35
          targetPose.lWrist += Math.sin(time * 6.0) * 0.08 * beatBoost
          targetPose.headPitch += Math.sin(time * 3.0) * 0.04
        } else if (activeIdx === 5) {
          // Scene 06: Intelligence Engine — Zero-G hover & wingspan pulse
          targetPose.hipsY += Math.sin(time * 2.0) * 0.06
          targetPose.lShoulderRoll += Math.sin(time * 1.5) * 0.1
          targetPose.rShoulderRoll -= Math.sin(time * 1.5) * 0.1
        } else if (activeIdx === 6) {
          // Scene 07: Studio Hub — calm executive survey
          targetPose.headYaw += Math.sin(time * 0.85) * 0.22
          targetPose.spineYaw += Math.sin(time * 0.85) * 0.08
        } else if (activeIdx === 7) {
          // Scene 08: Launch — deep thruster crouch into ascending flight
          const crouchPhase = Math.sin(smoothstep(0.0, 0.45, localProgress) * Math.PI)
          const launchPhase = smoothstep(0.35, 1.0, localProgress)
          targetPose.hipsY = -0.22 * crouchPhase + 0.55 * launchPhase
          targetPose.thighPitch = -0.58 * crouchPhase + 0.22 * launchPhase
          targetPose.kneeBend = 0.95 * crouchPhase + 0.15 * launchPhase
          targetPose.spinePitch = 0.26 * crouchPhase - 0.22 * launchPhase
          targetPose.headPitch = -0.15 * crouchPhase - 0.26 * launchPhase
          targetPose.lShoulderPitch = -0.35 * crouchPhase + 0.58 * launchPhase
          targetPose.rShoulderPitch = -0.35 * crouchPhase + 0.58 * launchPhase
        }

        for (const k of POSE_KEYS) {
          currentPose[k] = damp(currentPose[k], targetPose[k], 7.5, delta)
        }

        // 4. Apply world-axis rotations in strict parent-to-child order
        if (hipsBone) {
          hipsBone.position.set(
            standingHipsBase.x,
            standingHipsBase.y + currentPose.hipsY * 95,
            standingHipsBase.z
          )
          hipsBone.updateMatrixWorld(true)
        }

        applyWorldRotation(spine1Bone, WORLD_X, currentPose.spinePitch * 0.55)
        applyWorldRotation(spine1Bone, WORLD_Y, currentPose.spineYaw * 0.55)
        applyWorldRotation(spine2Bone, WORLD_X, currentPose.spinePitch * 0.45)
        applyWorldRotation(spine2Bone, WORLD_Y, currentPose.spineYaw * 0.45)
        applyWorldRotation(spine2Bone, WORLD_Z, currentPose.spineRoll)

        applyWorldRotation(headBone, WORLD_X, currentPose.headPitch)
        applyWorldRotation(headBone, WORLD_Y, currentPose.headYaw)
        applyWorldRotation(leftHornBone, WORLD_Z, currentPose.hornFlare)
        applyWorldRotation(rightHornBone, WORLD_Z, -currentPose.hornFlare)

        applyWorldRotation(leftShoulderBone, WORLD_X, currentPose.lShoulderPitch)
        applyWorldRotation(leftShoulderBone, WORLD_Z, currentPose.lShoulderRoll)
        applyWorldRotation(leftElbowBone, WORLD_X, currentPose.lElbow)
        applyWorldRotation(leftWristBone, WORLD_X, currentPose.lWrist)

        applyWorldRotation(rightShoulderBone, WORLD_X, currentPose.rShoulderPitch)
        applyWorldRotation(rightShoulderBone, WORLD_Z, currentPose.rShoulderRoll)
        applyWorldRotation(rightElbowBone, WORLD_X, currentPose.rElbow)
        applyWorldRotation(rightWristBone, WORLD_X, currentPose.rWrist)

        applyWorldRotation(leftThighBone, WORLD_X, currentPose.thighPitch)
        applyWorldRotation(rightThighBone, WORLD_X, currentPose.thighPitch)
        applyWorldRotation(leftCalfBone, WORLD_X, currentPose.kneeBend)
        applyWorldRotation(rightCalfBone, WORLD_X, currentPose.kneeBend)

        // Kinetic finger typing cascade in Scene 05
        if (leftFingerBones.length > 0 && activeIdx === 4) {
          const typingStrength = director.isTypingBeat ? 1.0 : 0.45
          const typeFreq = director.isTypingBeat ? 16 : 6
          leftFingerBones.forEach((fBone, idx) => {
            const wave = Math.sin(time * typeFreq + idx * 0.85) * 0.35 * typingStrength
            applyWorldRotation(fBone, WORLD_X, wave)
          })
        }
      }

      // D. Environment Movement & Effects
      if (visorMaterial) {
        const pulse = 0.35 + Math.sin(time * 3.0) * 0.25
        visorMaterial.emissiveIntensity = activeIdx === 0 || activeIdx === 1 || activeIdx === 7 ? 0.85 + pulse : 0.45
      }

      const targetBacklightIntensity = activeIdx === 7 ? 8.5 : activeIdx === 6 ? 1.5 : 0.0
      vermilionBacklight.intensity = damp(vermilionBacklight.intensity, targetBacklightIntensity, 6, delta)

      const isScene2 = activeIdx === 1
      hudRing1.material.opacity = damp(hudRing1.material.opacity, isScene2 ? 0.45 : 0.0, 8, delta)
      hudRing2.material.opacity = damp(hudRing2.material.opacity, isScene2 ? 0.3 : 0.0, 8, delta)
      hudRingGroup.rotation.z = time * 0.3
      hudRingGroup.rotation.y = time * 0.15

      const isScene3 = activeIdx === 2
      splineMat.opacity = damp(splineMat.opacity, isScene3 ? 0.65 : 0.0, 8, delta)
      splineMesh.rotation.y = time * 0.08

      const isScene4 = activeIdx === 3
      laserMat.opacity = damp(laserMat.opacity, isScene4 ? 0.75 : 0.0, 8, delta)
      ;(Object.keys(nodeMeshes) as CharacterId[]).forEach((cId) => {
        const mesh = nodeMeshes[cId]
        if (mesh) {
          const mat = mesh.material as THREE.MeshBasicMaterial
          const isTargeted = director.activeCharacter === cId
          mat.opacity = damp(mat.opacity, isScene4 ? (isTargeted ? 0.95 : 0.45) : 0.0, 8, delta)
          mesh.rotation.y = time * (isTargeted ? 2.2 : 0.8)
          mesh.rotation.x = time * 0.5
        }
      })

      if (spine2Bone && isScene4) {
        const chestPos = new THREE.Vector3()
        spine2Bone.getWorldPosition(chestPos)
        const coords = [nodeCoords.kane, nodeCoords.solomon, nodeCoords.aria]
        for (let i = 0; i < 3; i++) {
          const idx = i * 6
          laserPositions[idx] = chestPos.x
          laserPositions[idx + 1] = chestPos.y
          laserPositions[idx + 2] = chestPos.z
          laserPositions[idx + 3] = coords[i][0]
          laserPositions[idx + 4] = coords[i][1]
          laserPositions[idx + 5] = coords[i][2]
        }
        laserGeom.attributes.position.needsUpdate = true
      }

      const isScene6 = activeIdx === 5
      const gMat = geminiNode.material as THREE.MeshBasicMaterial
      const qMat = groqNode.material as THREE.MeshBasicMaterial
      gMat.opacity = damp(gMat.opacity, isScene6 ? 0.75 : 0.0, 8, delta)
      qMat.opacity = damp(qMat.opacity, isScene6 ? 0.6 : 0.0, 8, delta)
      geminiNode.rotation.y = time * 0.8
      geminiNode.rotation.x = time * 0.4
      groqNode.rotation.y = -time * 1.1

      if (isScene6) {
        emberMat.opacity = damp(emberMat.opacity, 0.65, 8, delta)
        emberCloud.rotation.y = time * 0.45
      } else {
        emberMat.opacity = damp(emberMat.opacity, 0.2, 6, delta)
        emberCloud.rotation.y = time * 0.05
      }

      const isScene7 = activeIdx === 6
      d3Mat.opacity = damp(d3Mat.opacity, isScene7 ? 0.75 : 0.0, 8, delta)

      dustCloud.rotation.y = time * 0.015
      dustCloud.rotation.x = time * 0.008

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      isDisposed = true
      cancelAnimationFrame(rafId)
      if (scanWipeTimer) window.clearTimeout(scanWipeTimer)
      resizeObserver.disconnect()
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("resize", onResize)

      renderer.dispose()
      dustGeom.dispose()
      dustMat.dispose()
      emberGeom.dispose()
      emberMat.dispose()
      hudRing1.geometry.dispose()
      hudRing2.geometry.dispose()
      splineGeom.dispose()
      splineMat.dispose()
      laserGeom.dispose()
      laserMat.dispose()
      geminiNode.geometry.dispose()
      groqNode.geometry.dispose()
      d3Geom.dispose()
      d3Mat.dispose()
      hazardStripeTexture.dispose()

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  const handleSelectScene = (sec: SectionChoreography) => {
    const el = document.getElementById(sec.id)
    if (el) {
      window.scrollTo({ top: el.offsetTop + 2, behavior: "smooth" })
    }
  }

  const handleSelectTransition = (transIdx: number) => {
    const elCur = document.getElementById(SCENES[transIdx].id)
    const elNext = document.getElementById(SCENES[transIdx + 1]?.id || "")
    if (elCur && elNext) {
      const top = elCur.offsetTop
      const nextTop = elNext.offsetTop
      const mid = top + (nextTop - top) * 0.5
      window.scrollTo({ top: mid, behavior: "smooth" })
    } else if (elCur) {
      window.scrollTo({ top: elCur.offsetTop, behavior: "smooth" })
    }
  }

  return (
    <>
      <div
        ref={containerRef}
        className="fixed inset-0 pointer-events-none z-[5] overflow-hidden"
        aria-hidden="true"
      >
        {isLoading && (
          <div className="absolute bottom-6 right-6 flex items-center space-x-2 text-[10px] font-mono-tech text-[#565656] uppercase tracking-widest pointer-events-none">
            <div className="w-2 h-2 rounded-full bg-[#f5f5f5] animate-ping" />
            <span>SYNCHRONIZING MECHA TELEMETRY...</span>
          </div>
        )}

        {loadError && (
          <div className="absolute bottom-6 right-6 text-[10px] font-mono-tech text-[#d93b13] uppercase tracking-wider pointer-events-none">
            // {loadError}
          </div>
        )}
      </div>

      <div
        className={`fixed inset-0 pointer-events-none z-[18] transition-opacity duration-300 ${scanWipeActive ? "opacity-100" : "opacity-0"}`}
        aria-hidden="true"
      >
        <div className="w-full h-0.5 bg-[#ff5a1f] shadow-[0_0_20px_#ff5a1f] animate-pulse" />
        <div className="w-full h-full bg-gradient-to-b from-[#ff5a1f]/10 via-transparent to-transparent" />
      </div>

      <div
        ref={halftoneRef}
        className="fixed inset-0 pointer-events-none z-[12]"
        style={{
          opacity: 0,
          backgroundImage:
            "radial-gradient(#ff5a1f 1px, transparent 1px), radial-gradient(#141519 1px, transparent 1px)",
          backgroundSize: "8px 8px",
          backgroundPosition: "0 0, 4px 4px",
        }}
        aria-hidden="true"
      />

      {!isLoading && !loadError && (
        <div className="fixed bottom-6 left-6 z-[25] pointer-events-auto select-none">
          <div className="bg-[#0a0a0d]/92 backdrop-blur-md border border-[#242424] px-3.5 py-2.5 rounded-none max-w-[480px] sm:max-w-none shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#1b1b1f] text-[9px] font-mono-tech text-[#929292] tracking-widest uppercase gap-3">
              <div className="flex items-center space-x-2">
                <span className={`w-1.5 h-1.5 rounded-full ${actionSeqActive ? "bg-[#ff5a1f] animate-ping" : "bg-[#565656]"}`} />
                <span className="text-[#f5f5f5]">DIRECTORIAL CHOREOGRAPHY // 8 SCENES</span>
              </div>
              <div className="flex items-center space-x-2.5">
                {actionSeqActive ? (
                  <span className="text-[#ff5a1f] font-bold flex items-center space-x-1 animate-pulse">
                    <span>⚡ ACTION:</span>
                    <span>{activeActionLabel.split("//")[1] || activeActionLabel}</span>
                  </span>
                ) : (
                  <span className="text-[#727278] hidden sm:inline">[{activeAnim.toUpperCase()}]</span>
                )}
                <span className="text-[#ff5a1f]">{scrollDirection}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[7.5px] font-mono-tech text-[#565656] uppercase tracking-wider mb-1">
              <span>01 // DWELL SCENES (STATIONARY SENTINEL):</span>
            </div>
            <div className="flex items-center space-x-1 sm:space-x-1.5 flex-wrap gap-y-1 mb-2">
              {SCENES.map((sec, idx) => {
                const isActive = activeSceneIdx === idx && !actionSeqActive
                return (
                  <button
                    key={sec.id}
                    onClick={() => handleSelectScene(sec)}
                    className={`px-2 py-1 text-[8px] sm:text-[9px] font-mono-tech tracking-wider uppercase transition-all duration-200 border ${isActive
                      ? "bg-[#ff5a1f] text-[#000000] border-[#ff5a1f] font-bold shadow-[0_0_12px_rgba(255,90,31,0.4)]"
                      : "bg-[#111115] text-[#929292] border-[#222226] hover:text-[#f5f5f5] hover:border-[#44444a]"
                      }`}
                    title={sec.desc}
                  >
                    {sec.shortLabel}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between text-[7.5px] font-mono-tech text-[#ff5a1f]/80 uppercase tracking-wider mb-1">
              <span>02 // IN-BETWEEN ACTION SEQUENCES (SCROLL-SCRUBBED):</span>
              {actionSeqActive && (
                <span ref={scrubHeaderPctRef} className="text-[#ff5a1f] font-bold">
                  SCRUBBING 0%
                </span>
              )}
            </div>
            <div className="flex items-center space-x-1 sm:space-x-1.5 flex-wrap gap-y-1">
              {TRANSITION_ACTIONS.map((seq, tIdx) => {
                const isTransActive = actionSeqActive && activeActionIndex === tIdx
                return (
                  <button
                    key={seq.id}
                    onClick={() => handleSelectTransition(tIdx)}
                    className={`px-1.5 py-0.5 text-[7px] sm:text-[8px] font-mono-tech tracking-wider uppercase transition-all duration-200 border ${isTransActive
                      ? "bg-[#ff5a1f] text-[#000000] border-[#ff5a1f] font-bold shadow-[0_0_14px_rgba(255,90,31,0.5)] scale-[1.03]"
                      : "bg-[#0d0d10] text-[#727278] border-[#1d1d22] hover:text-[#ff5a1f] hover:border-[#ff5a1f]/40"
                      }`}
                    title={seq.desc}
                  >
                    {seq.shortLabel}
                  </button>
                )
              })}
            </div>

            <div className="mt-2 pt-1.5 border-t border-[#18181c]">
              <div className="flex items-center justify-between text-[8px] font-mono-tech text-[#66666e] tracking-widest mb-1 uppercase">
                <span className="truncate max-w-[280px] text-[#929292]">{telemetryStatus}</span>
                <span ref={progressTextRef} className="text-[#ff5a1f] font-bold">
                  0%
                </span>
              </div>
              <div className="w-full h-0.5 bg-[#18181f] overflow-hidden relative">
                <div
                  ref={progressBarRef}
                  className={`h-full ${actionSeqActive ? "bg-[#ff5a1f] shadow-[0_0_8px_#ff5a1f]" : "bg-[#f5f5f5]"}`}
                  style={{ width: "0%" }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
