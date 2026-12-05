<script setup lang="ts">
/**
 * Hero 三维星空：Three.js 粒子星云 + 鼠标视差。
 * 父级需用 <ClientOnly> 包裹；滚动出视野 / 页签切后台自动停帧省电。
 * prefers-reduced-motion 时只渲染一帧静态星空。
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
const container = ref<HTMLElement | null>(null)

let THREE: any = null
let renderer: any = null
let scene: any = null
let camera: any = null
let group: any = null
let clouds: {
  points: any
  material: any
  base: number
  amp: number
  speed: number
  phase: number
  dir: number
}[] = []
let raf = 0
let inView = true
let reduced = false
let targetX = 0
let targetY = 0
let curX = 0
let curY = 0
let resizeObs: ResizeObserver | null = null
let ioObs: IntersectionObserver | null = null
let onMove: ((e: MouseEvent) => void) | null = null

/** 球壳分布的粒子云，颜色从调色板随机取 */
function makeCloud(count: number, radius: number, palette: string[], size: number, squash = 0.62) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const color = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const r = radius * (0.5 + Math.random() * 0.5)
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * squash
    positions[i * 3 + 2] = r * Math.cos(phi)
    color.set(palette[(Math.random() * palette.length) | 0])
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  const material = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    map: makeDotTexture(),
  })
  return { points: new THREE.Points(geometry, material), material }
}

/** 圆形柔光贴图：让粒子是光球而不是方块 */
function makeDotTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

async function mount() {
  const el = container.value
  if (!el)
    return
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  THREE = await import('three')

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(el.clientWidth, el.clientHeight)
  el.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(55, el.clientWidth / el.clientHeight, 0.1, 60)
  camera.position.set(0, 0, 7)
  group = new THREE.Group()
  scene.add(group)

  // 三团星尘：暖白远层 / 琥珀中层 / 淡蓝近层，各自呼吸与转向
  clouds = [
    { ...makeCloud(650, 10, ['#FFF1D1', '#FFF8E7', '#FFEFC2'], 0.055), base: 0.7, amp: 0.25, speed: 0.9, phase: 0, dir: 1 },
    { ...makeCloud(300, 8, ['#F5C97B', '#F0B25A', '#F59E0B'], 0.075), base: 0.6, amp: 0.3, speed: 1.4, phase: 2.1, dir: -0.6 },
    { ...makeCloud(200, 6.5, ['#C7D2FE', '#A5B4FC', '#E0E7FF'], 0.065), base: 0.55, amp: 0.3, speed: 1.1, phase: 4.2, dir: 0.8 },
  ]
  for (const c of clouds)
    group.add(c.points)

  const tick = (t: number) => {
    raf = requestAnimationFrame(tick)
    if (document.hidden || !inView)
      return
    const time = t / 1000
    group.rotation.y += 0.00045
    for (const c of clouds) {
      c.points.rotation.y += 0.0002 * c.dir
      c.material.opacity = c.base + Math.sin(time * c.speed + c.phase) * c.amp
    }
    curX += (targetX - curX) * 0.04
    curY += (targetY - curY) * 0.04
    camera.position.x = curX * 0.9
    camera.position.y = -curY * 0.6
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  }

  if (reduced) {
    renderer.render(scene, camera)
    return
  }

  raf = requestAnimationFrame(tick)

  onMove = (e: MouseEvent) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2
    targetY = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('mousemove', onMove, { passive: true })

  resizeObs = new ResizeObserver(() => {
    if (!el.clientWidth || !el.clientHeight)
      return
    renderer.setSize(el.clientWidth, el.clientHeight)
    camera.aspect = el.clientWidth / el.clientHeight
    camera.updateProjectionMatrix()
  })
  resizeObs.observe(el)

  ioObs = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting
  })
  ioObs.observe(el)
}

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  resizeObs?.disconnect()
  ioObs?.disconnect()
  if (onMove)
    window.removeEventListener('mousemove', onMove)
  for (const c of clouds) {
    c.points.geometry?.dispose()
    c.material?.dispose()
  }
  clouds = []
  renderer?.dispose()
  renderer?.domElement?.remove()
  renderer = scene = camera = group = null
})

onMounted(mount)
</script>

<template>
  <div
    ref="container"
    class="pointer-events-none absolute inset-0 overflow-hidden"
    aria-hidden="true"
  />
</template>
