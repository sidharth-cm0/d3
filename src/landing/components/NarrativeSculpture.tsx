import React, { useEffect, useRef, useState } from "react"
import * as THREE from "three"

interface NarrativeSculptureProps {
  variant?: "hero" | "cta"
  className?: string
}

export const NarrativeSculpture: React.FC<NarrativeSculptureProps> = ({
  variant = "hero",
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [webglSupported, setWebglSupported] = useState(true)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Check WebGL availability
    const checkWebGL = () => {
      try {
        const canvas = document.createElement("canvas")
        return !!(
          window.WebGLRenderingContext &&
          (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
        )
      } catch {
        return false
      }
    }

    if (!checkWebGL()) {
      setWebglSupported(false)
      return
    }

    // Three.js Scene Setup
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x000000, 0.04)

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.z = variant === "hero" ? 7.2 : 6.0

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    container.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x0f0f12, 1.5)
    scene.add(ambientLight)

    const vermilionLight = new THREE.PointLight(0xff5a1f, variant === "hero" ? 5 : 8, 20)
    vermilionLight.position.set(2, 3, 4)
    scene.add(vermilionLight)

    const secondaryLight = new THREE.PointLight(0xd93b13, 3, 15)
    secondaryLight.position.set(-3, -2, -2)
    scene.add(secondaryLight)

    // Core Procedural Structure: Complex Torus Knot / Organic Filament Network
    const sculptureGroup = new THREE.Group()
    scene.add(sculptureGroup)

    // 1. Procedural Geometric Core
    // In CTA variant, geometry is tighter and more crystalline; in Hero it is more open and exploratory
    const knotGeom = variant === "hero"
      ? new THREE.TorusKnotGeometry(1.7, 0.42, 128, 32, 2, 5)
      : new THREE.TorusKnotGeometry(1.6, 0.48, 160, 48, 3, 7)

    const wireframeMat = new THREE.MeshStandardMaterial({
      color: 0x18181c,
      emissive: 0xff5a1f,
      emissiveIntensity: variant === "hero" ? 0.18 : 0.42,
      roughness: 0.25,
      metalness: 0.9,
      wireframe: true,
      transparent: true,
      opacity: variant === "hero" ? 0.35 : 0.65,
    })

    const coreMesh = new THREE.Mesh(knotGeom, wireframeMat)
    sculptureGroup.add(coreMesh)

    // 2. Inner Glowing Core Ribbon
    const innerGeom = new THREE.IcosahedronGeometry(0.85, 2)
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xff5a1f,
      emissive: 0xff5a1f,
      emissiveIntensity: variant === "hero" ? 0.8 : 1.5,
      roughness: 0.1,
      metalness: 0.5,
      wireframe: true,
    })
    const innerCore = new THREE.Mesh(innerGeom, innerMat)
    sculptureGroup.add(innerCore)

    // 3. Narrative Nodes (Pivotal Story Points)
    const nodeCount = variant === "hero" ? 36 : 54
    const nodeGeom = new THREE.SphereGeometry(0.045, 12, 12)
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xff7a3d,
    })
    const nodesInstanced = new THREE.InstancedMesh(nodeGeom, nodeMat, nodeCount)

    const dummy = new THREE.Object3D()
    const nodePositions: THREE.Vector3[] = []

    for (let i = 0; i < nodeCount; i++) {
      const u = (i / nodeCount) * Math.PI * 2 * (variant === "hero" ? 2 : 3)
      const p = 2
      const q = variant === "hero" ? 5 : 7
      const r = 1.7 + Math.sin(i * 1.5) * 0.35

      const x = r * (2 + Math.cos(q * u / p)) * 0.5 * Math.cos(u)
      const y = r * (2 + Math.cos(q * u / p)) * 0.5 * Math.sin(u)
      const z = Math.sin(q * u / p) * 1.1

      dummy.position.set(x, y, z)
      dummy.scale.setScalar(0.8 + Math.random() * 0.8)
      dummy.updateMatrix()
      nodesInstanced.setMatrixAt(i, dummy.matrix)
      nodePositions.push(new THREE.Vector3(x, y, z))
    }
    nodesInstanced.instanceMatrix.needsUpdate = true
    sculptureGroup.add(nodesInstanced)

    // 4. Interconnecting Narrative Filament Lines
    const filamentPoints: THREE.Vector3[] = []
    for (let i = 0; i < nodePositions.length; i++) {
      const p1 = nodePositions[i]
      for (let j = i + 1; j < nodePositions.length; j++) {
        const p2 = nodePositions[j]
        if (p1.distanceTo(p2) < 1.45) {
          filamentPoints.push(p1, p2)
        }
      }
    }

    const filamentGeom = new THREE.BufferGeometry().setFromPoints(filamentPoints)
    const filamentMat = new THREE.LineBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: variant === "hero" ? 0.35 : 0.6,
      blending: THREE.AdditiveBlending,
    })
    const filamentLines = new THREE.LineSegments(filamentGeom, filamentMat)
    sculptureGroup.add(filamentLines)

    // 5. Ambient Narrative Particle Dust Cloud
    const particleCount = variant === "hero" ? 420 : 600
    const particlePositions = new Float32Array(particleCount * 3)
    const particleScales = new Float32Array(particleCount)

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 10
      particlePositions[i + 1] = (Math.random() - 0.5) * 10
      particlePositions[i + 2] = (Math.random() - 0.5) * 8
      particleScales[i / 3] = Math.random()
    }

    const particleGeom = new THREE.BufferGeometry()
    particleGeom.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3))

    // Tiny circular glowing sprite
    const particleMat = new THREE.PointsMaterial({
      color: 0xff5a1f,
      size: 0.035,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    })
    const particleSystem = new THREE.Points(particleGeom, particleMat)
    scene.add(particleSystem)

    // Interaction & Animation Loop
    let targetRotationX = 0
    let targetRotationY = 0
    let mouseX = 0
    let mouseY = 0
    let rafId: number
    let clock = new THREE.Clock()

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -(e.clientY / window.innerHeight) * 2 + 1
      mouseX = nx * 0.4
      mouseY = ny * 0.35
    }

    window.addEventListener("mousemove", onMouseMove, { passive: true })

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener("resize", handleResize)

    // Scroll listener to update rotation/scale subtly
    let scrollY = window.scrollY
    const handleScroll = () => {
      scrollY = window.scrollY
    }
    window.addEventListener("scroll", handleScroll, { passive: true })

    // Entrance animation variable
    let entranceProgress = 0

    const render = () => {
      const delta = clock.getDelta()
      const time = clock.getElapsedTime()

      // Smooth entrance
      if (entranceProgress < 1) {
        entranceProgress += delta * 0.8
        const scaleVal = THREE.MathUtils.lerp(0.2, 1, Math.min(1, entranceProgress))
        sculptureGroup.scale.set(scaleVal, scaleVal, scaleVal)
      }

      // Smooth lerp to mouse
      targetRotationY += (mouseX - targetRotationY) * 0.05
      targetRotationX += (mouseY - targetRotationX) * 0.05

      // Base idle continuous rotation + mouse interaction
      sculptureGroup.rotation.y = time * 0.18 + targetRotationY
      sculptureGroup.rotation.x = Math.sin(time * 0.12) * 0.15 + targetRotationX
      sculptureGroup.rotation.z = Math.cos(time * 0.1) * 0.08

      // Inner core counter-rotation
      innerCore.rotation.y = -time * 0.4
      innerCore.rotation.x = time * 0.25

      // Subtle breath pulsing on lights
      vermilionLight.intensity = (variant === "hero" ? 5 : 8) + Math.sin(time * 2.0) * 1.2
      vermilionLight.position.x = Math.sin(time * 0.5) * 3
      vermilionLight.position.y = Math.cos(time * 0.4) * 3

      // Background particles gentle drift
      particleSystem.rotation.y = time * 0.03
      particleSystem.rotation.x = time * 0.015

      // Subtle response to scroll
      const scrollFactor = (scrollY / (window.innerHeight || 1)) * 0.2
      camera.position.y = -scrollFactor * 0.5

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("scroll", handleScroll)

      // Clean disposal
      knotGeom.dispose()
      wireframeMat.dispose()
      innerGeom.dispose()
      innerMat.dispose()
      nodeGeom.dispose()
      nodeMat.dispose()
      filamentGeom.dispose()
      filamentMat.dispose()
      particleGeom.dispose()
      particleMat.dispose()
      renderer.dispose()

      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [variant])

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center pointer-events-none select-none ${className}`}
      aria-label="Interactive 3D procedural screenplay narrative sculpture"
    >
      {/* CSS-based fallback if WebGL is disabled or fails */}
      {!webglSupported && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-72 h-72 rounded-full border border-[#ff5a1f]/40 animate-pulse flex items-center justify-center shadow-[0_0_50px_rgba(255,90,31,0.2)]">
            <div className="w-48 h-48 rounded-full border border-[#ff5a1f]/60 animate-spin" style={{ animationDuration: "25s" }} />
            <div className="absolute w-28 h-28 rounded-full border border-dashed border-[#ff5a1f]" />
            <div className="absolute w-3 h-3 bg-[#ff5a1f] rounded-full shadow-[0_0_12px_#ff5a1f]" />
            <div className="absolute -bottom-8 font-mono-tech text-[10px] tracking-widest text-[#565656] uppercase">
              // PROCEDURAL SIGNAL ACTIVE (FALLBACK MODE)
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

