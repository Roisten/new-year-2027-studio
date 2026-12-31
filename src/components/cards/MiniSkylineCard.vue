<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { getCityById } from '../../data/cities'
import type { CardData, SkylineParticleMode } from '../../types/card'
import { formatAtNickname, measureVisualUnits, wrapSvgText } from '../../utils/textWrap'

const props = defineProps<{
  data: CardData
  particleMode: SkylineParticleMode
}>()

interface BurstItem {
  id: number
  x: number
  y: number
  scale: number
  color: string
}

const svgRef = ref<SVGSVGElement | null>(null)
const bursts = ref<BurstItem[]>([])
const activeTimers: number[] = []
let burstCounter = 0

const SANS_FONT =
  "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
const MONO_FONT =
  "'SFMono-Regular', 'SF Mono', 'Menlo', 'Consolas', 'Liberation Mono', monospace"

const BURST_COLORS = ['#de8c7d', '#e5c384', '#84b5d8', '#c6a5c7', '#8ec2b4']

const AMBIENT_FIREWORKS = [
  { x: 64, y: 108, scale: 0.78, color: '#de8c7d', dur: '5.4s', begin: '-1.2s' },
  { x: 292, y: 92, scale: 0.88, color: '#e5c384', dur: '5.8s', begin: '-2.9s' },
  { x: 236, y: 152, scale: 0.62, color: '#84b5d8', dur: '6.2s', begin: '-4.1s' },
]

// 12 radial firework rays for crisp flat vector geometry
const FIREWORK_ANGLES = Array.from({ length: 12 }, (_, idx) => {
  const rad = (idx * 30 * Math.PI) / 180
  return {
    x1: Number((Math.cos(rad) * 5.2).toFixed(2)),
    y1: Number((Math.sin(rad) * 5.2).toFixed(2)),
    x2: Number((Math.cos(rad) * 14.5).toFixed(2)),
    y2: Number((Math.sin(rad) * 14.5).toFixed(2)),
    dx: Number((Math.cos(rad) * 17.5).toFixed(2)),
    dy: Number((Math.sin(rad) * 17.5).toFixed(2)),
  }
})

// 12 flat clock ticks
const CLOCK_TICKS = Array.from({ length: 12 }, (_, idx) => {
  const rad = (idx * 30 * Math.PI) / 180
  const major = idx % 3 === 0
  const rInner = major ? 12.2 : 13.6
  const rOuter = 15.1
  return {
    x1: Number((Math.sin(rad) * rInner).toFixed(2)),
    y1: Number((-Math.cos(rad) * rInner).toFixed(2)),
    x2: Number((Math.sin(rad) * rOuter).toFixed(2)),
    y2: Number((-Math.cos(rad) * rOuter).toFixed(2)),
    major,
  }
})

// Pre-seeded deterministic stars across upper night sky
const STARS = [
  { x: 38, y: 66, r: 0.9, o: 0.45 },
  { x: 96, y: 58, r: 0.75, o: 0.35 },
  { x: 132, y: 74, r: 0.85, o: 0.42 },
  { x: 198, y: 54, r: 0.7, o: 0.32 },
  { x: 248, y: 64, r: 1.0, o: 0.5 },
  { x: 318, y: 62, r: 0.8, o: 0.38 },
  { x: 46, y: 148, r: 0.75, o: 0.3 },
  { x: 108, y: 162, r: 0.95, o: 0.44 },
  { x: 162, y: 174, r: 0.7, o: 0.28 },
  { x: 214, y: 184, r: 0.8, o: 0.32 },
  { x: 274, y: 142, r: 0.75, o: 0.34 },
  { x: 326, y: 134, r: 0.9, o: 0.4 },
  { x: 84, y: 194, r: 0.65, o: 0.26 },
  { x: 298, y: 176, r: 0.7, o: 0.3 },
]

// 3-layer flat undulating snow bank anchored along top edge of frosted card (y=236)
const SNOW_BACK =
  'M38,236 L38,234.6 Q60,231.0 82,232.6 Q108,234.2 132,231.2 Q158,228.5 184,231.8 Q210,234.4 236,230.2 Q264,227.6 290,232.0 Q306,234.2 322,234.6 L322,236 Z'
const SNOW_MID =
  'M38,236 L38,235.0 Q64,232.0 92,233.6 Q120,234.8 148,232.2 Q176,229.8 206,233.2 Q236,235.0 264,231.5 Q292,230.2 322,235.0 L322,236 Z'
const SNOW_FRONT =
  'M38,236 L38,235.3 Q70,233.0 100,234.4 Q134,235.2 164,233.0 Q196,231.6 228,234.0 Q258,235.4 288,232.6 Q306,233.8 322,235.3 L322,236 Z'

const SNOW_PUFFS = [
  { x: 66, y: 233.6, r: 1.5, o: 0.9 },
  { x: 96, y: 234.2, r: 1.25, o: 0.8 },
  { x: 136, y: 233.0, r: 1.55, o: 0.92 },
  { x: 162, y: 232.4, r: 1.35, o: 0.88 },
  { x: 194, y: 233.8, r: 1.45, o: 0.85 },
  { x: 224, y: 233.2, r: 1.2, o: 0.78 },
  { x: 256, y: 232.5, r: 1.55, o: 0.92 },
  { x: 288, y: 233.6, r: 1.3, o: 0.82 },
]

// Falling snow specks (deterministic positions also used directly in static PNG export)
const SNOW_FLAKES = Array.from({ length: 28 }, (_, i) => {
  const x = Number((22 + ((i * 53 + (i % 4) * 19) % 316)).toFixed(1))
  const y = Number((54 + ((i * 41 + (i % 3) * 17) % 168)).toFixed(1))
  const layer = i % 3
  const r = layer === 0 ? 0.9 : layer === 1 ? 1.35 : 1.75
  const o = layer === 0 ? 0.44 : layer === 1 ? 0.68 : 0.86
  const dur = (layer === 0 ? 15 : layer === 1 ? 11.5 : 8.5) + (i % 5) * 0.9
  const delay = -((i * 1.37) % dur)
  return { x, y, r, o, dur: `${dur.toFixed(1)}s`, delay: `${delay.toFixed(2)}s`, cls: `ms-s${(i % 3) + 1}` }
})

// Falling muted honey-gold osmanthus blossoms
const OSMANTHUS_PETALS = Array.from({ length: 20 }, (_, i) => {
  const x = Number((26 + ((i * 67 + (i % 3) * 13) % 308)).toFixed(1))
  const y = Number((58 + ((i * 39 + (i % 5) * 11) % 164)).toFixed(1))
  const colors = ['#e5c16c', '#d7ae56', '#f0d78f']
  const color = colors[i % 3]!
  const rot = (i * 37) % 360
  const dur = 10 + (i % 5) * 1.4
  const delay = -((i * 1.15) % dur)
  const scale = i % 2 === 0 ? 0.95 : 0.78
  return { x, y, color, rot, scale, dur: `${dur.toFixed(1)}s`, delay: `${delay.toFixed(2)}s`, cls: `ms-o${(i % 2) + 1}` }
})

// Frosted crystalline lines inside card corners (echoing Dagda.html)
const FROST_LINES = [
  { x1: 28, y1: 350, x2: 40, y2: 344, o: 0.24 },
  { x1: 32, y1: 355, x2: 46, y2: 350, o: 0.18 },
  { x1: 28, y1: 342, x2: 36, y2: 336, o: 0.2 },
  { x1: 36, y1: 347, x2: 42, y2: 340, o: 0.15 },
  { x1: 331, y1: 243, x2: 317, y2: 251, o: 0.28 },
  { x1: 327, y1: 240, x2: 314, y2: 254, o: 0.22 },
  { x1: 332, y1: 252, x2: 316, y2: 259, o: 0.2 },
  { x1: 322, y1: 244, x2: 312, y2: 249, o: 0.18 },
  { x1: 330, y1: 348, x2: 316, y2: 354, o: 0.2 },
]

const FROST_DOTS = [
  { x: 31, y: 331, r: 0.7, o: 0.24 },
  { x: 35, y: 338, r: 0.85, o: 0.34 },
  { x: 40, y: 343, r: 0.7, o: 0.28 },
  { x: 33, y: 348, r: 0.95, o: 0.38 },
  { x: 38, y: 353, r: 0.8, o: 0.32 },
  { x: 45, y: 355, r: 0.65, o: 0.24 },
  { x: 327, y: 243, r: 1.0, o: 0.48 },
  { x: 321, y: 246, r: 0.8, o: 0.4 },
  { x: 315, y: 242, r: 0.75, o: 0.36 },
  { x: 325, y: 252, r: 0.85, o: 0.4 },
  { x: 318, y: 256, r: 0.7, o: 0.3 },
  { x: 311, y: 248, r: 0.65, o: 0.24 },
  { x: 304, y: 244, r: 0.6, o: 0.2 },
  { x: 326, y: 349, r: 0.8, o: 0.34 },
  { x: 319, y: 353, r: 0.7, o: 0.26 },
]

const city = computed(() => getCityById(props.data.cityId))
const nicknameText = computed(() => formatAtNickname(props.data.nickname))

const wishLines = computed(() => {
  const wish = props.data.wish2027.trim() || '愿新岁平安顺遂，仍有热爱可赴山海。'
  const nickUnits = measureVisualUnits(nicknameText.value)
  const firstBudget = Math.max(7, 19.6 - nickUnits - 0.75)

  if (measureVisualUnits(wish) <= firstBudget) {
    return [wish]
  }

  // Split cleanly across 2 lines inside the frosted card
  const firstPass = wrapSvgText(wish, firstBudget, 2)
  const firstLine = firstPass[0] ?? ''
  const rest = wish.slice(firstLine.length).replace(/^[，。、\s]+/, '').trim()
  if (!rest) {
    return [firstLine]
  }
  const secondPass = wrapSvgText(rest, 19.4, 1)
  return [firstLine, secondPass[0] ?? '']
})

const hasSecondLine = computed(() => wishLines.value.length > 1)
const row1Y = computed(() => (hasSecondLine.value ? 270 : 282))
const row2Y = 292

function handleSvgClick(event: MouseEvent): void {
  const svg = svgRef.value
  if (!svg) return
  const ctm = svg.getScreenCTM()
  if (!ctm) return

  const pt = svg.createSVGPoint()
  pt.x = event.clientX
  pt.y = event.clientY
  const local = pt.matrixTransform(ctm.inverse())

  // Only launch fireworks inside the night sky region above the frosted card
  if (local.y < 24 || local.y > 224 || local.x < 14 || local.x > 346) return

  const id = ++burstCounter
  const color = BURST_COLORS[id % BURST_COLORS.length]!
  const scale = Number((0.72 + (id % 3) * 0.14).toFixed(2))
  bursts.value = [...bursts.value.slice(-7), { id, x: local.x, y: local.y, scale, color }]

  const timer = window.setTimeout(() => {
    bursts.value = bursts.value.filter((item) => item.id !== id)
  }, 1900)
  activeTimers.push(timer)
}

onBeforeUnmount(() => {
  activeTimers.forEach((id) => window.clearTimeout(id))
})

defineExpose({
  getSvgElement: () => svgRef.value,
})
</script>

<template>
  <svg
    ref="svgRef"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 360 480"
    class="card-svg ms-svg"
    role="img"
    aria-label="2027 微缩夜景状态卡"
    @click="handleSvgClick"
  >
    <defs>
      <linearGradient id="ms-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#171923" />
        <stop offset="48%" stop-color="#121318" />
        <stop offset="100%" stop-color="#101116" />
      </linearGradient>

      <linearGradient id="ms-card-bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#22242a" />
        <stop offset="56%" stop-color="#1b1d22" />
        <stop offset="100%" stop-color="#17181d" />
      </linearGradient>

      <linearGradient id="ms-card-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#525766" stop-opacity="0.72" />
        <stop offset="48%" stop-color="#353842" stop-opacity="0.65" />
        <stop offset="100%" stop-color="#64748b" stop-opacity="0.7" />
      </linearGradient>

      <radialGradient id="ms-frost-tr" cx="100%" cy="0%" r="44%">
        <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0.22" />
        <stop offset="55%" stop-color="#94a3b8" stop-opacity="0.07" />
        <stop offset="100%" stop-color="#1b1d22" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="ms-frost-bl" cx="0%" cy="100%" r="36%">
        <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.18" />
        <stop offset="55%" stop-color="#94a3b8" stop-opacity="0.05" />
        <stop offset="100%" stop-color="#1b1d22" stop-opacity="0" />
      </radialGradient>

      <clipPath id="ms-sky-clip">
        <rect x="0" y="0" width="360" height="236" />
      </clipPath>

      <clipPath id="ms-city-clip">
        <rect x="34" y="166" width="292" height="70" />
      </clipPath>

      <linearGradient id="ms-horizon-fade" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#191e2c" stop-opacity="0" />
        <stop offset="100%" stop-color="#191e2c" stop-opacity="0.52" />
      </linearGradient>

      <linearGradient id="ms-lighthouse-beam" x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stop-color="#f0dfab" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#f0dfab" stop-opacity="0" />
      </linearGradient>

      <clipPath id="ms-card-clip">
        <rect x="24" y="236" width="312" height="124" rx="18" />
      </clipPath>
    </defs>

    <!-- Base matte charcoal night canvas -->
    <rect width="360" height="480" fill="url(#ms-bg)" />

    <!-- Smooth sky horizon band -->
    <rect x="0" y="156" width="360" height="80" fill="url(#ms-horizon-fade)" />

    <!-- Quiet top micro label -->
    <text
      x="180"
      y="38"
      text-anchor="middle"
      fill="#60687c"
      font-size="8"
      letter-spacing="2.8"
      :font-family="MONO_FONT"
    >NEW YEAR EVE · 2026 → 2027</text>

    <!-- Quiet starfield -->
    <g fill="#d9e0ee">
      <circle
        v-for="(star, idx) in STARS"
        :key="`ms-star-${idx}`"
        :cx="star.x"
        :cy="star.y"
        :r="star.r"
        :opacity="star.o"
      />
    </g>

    <!-- Night sky layer: ambient + interactive flat vector fireworks -->
    <g clip-path="url(#ms-sky-clip)">
      <!-- Ambient restrained low-saturation fireworks -->
      <g
        v-for="(fw, idx) in AMBIENT_FIREWORKS"
        :key="`ms-afw-${idx}`"
        :transform="`translate(${fw.x}, ${fw.y}) scale(${fw.scale})`"
      >
        <g data-export-opacity="0.88" data-export-transform="scale(1)">
          <animate
            attributeName="opacity"
            values="0;0;0.9;0.82;0;0"
            keyTimes="0;0.14;0.24;0.54;0.78;1"
            :dur="fw.dur"
            :begin="fw.begin"
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0.12;0.12;0.86;1.02;1.14;1.14"
            keyTimes="0;0.14;0.28;0.54;0.78;1"
            :dur="fw.dur"
            :begin="fw.begin"
            repeatCount="indefinite"
          />
          <g stroke-linecap="round" :stroke="fw.color" stroke-width="1.25">
            <line
              v-for="(ray, rIdx) in FIREWORK_ANGLES"
              :key="`r-${rIdx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
            />
          </g>
          <g :fill="fw.color">
            <circle
              v-for="(ray, dIdx) in FIREWORK_ANGLES"
              :key="`d-${dIdx}`"
              :cx="ray.dx"
              :cy="ray.dy"
              r="1.05"
            />
          </g>
          <circle r="1.8" fill="#f3ebd8" />
        </g>
      </g>

      <!-- Click-to-launch temporary flat vector fireworks -->
      <g
        v-for="burst in bursts"
        :key="burst.id"
        :transform="`translate(${burst.x.toFixed(1)}, ${burst.y.toFixed(1)}) scale(${burst.scale})`"
        data-export-remove="true"
      >
        <g class="ms-burst">
          <g stroke-linecap="round" :stroke="burst.color" stroke-width="1.3">
            <line
              v-for="(ray, rIdx) in FIREWORK_ANGLES"
              :key="`br-${rIdx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
            />
          </g>
          <g :fill="burst.color">
            <circle
              v-for="(ray, dIdx) in FIREWORK_ANGLES"
              :key="`bd-${dIdx}`"
              :cx="ray.dx"
              :cy="ray.dy"
              r="1.15"
            />
          </g>
          <circle r="2" fill="#f7f1e3" />
        </g>
      </g>

      <!-- Flat Vector 2027 + Midnight Clock (zero 3D bevel, zero neon bloom) -->
      <g transform="translate(180, 114)" aria-label="2027">
        <!-- Digit 2 -->
        <text
          x="-62"
          y="16.5"
          text-anchor="middle"
          fill="#efe6d4"
          font-size="48"
          font-weight="600"
          letter-spacing="-1"
          :font-family="SANS_FONT"
        >2</text>

        <!-- Digit 0 replaced by minimal flat midnight clock -->
        <g transform="translate(-20, 0)">
          <!-- Expanding subtle midnight tick ring (hidden on export) -->
          <circle
            r="17"
            fill="none"
            stroke="#dfd2b4"
            stroke-width="0.9"
            opacity="0"
            data-export-opacity="0"
          >
            <animateTransform
              attributeName="transform"
              type="scale"
              values="1;1;1.32;1.32"
              keyTimes="0;0.74;0.96;1"
              dur="5.2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="opacity"
              values="0;0;0.42;0;0"
              keyTimes="0;0.73;0.75;0.96;1"
              dur="5.2s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="17" fill="#181b25" stroke="#efe6d4" stroke-width="2.1" />
          <g stroke="#dfd2b4" stroke-linecap="round">
            <line
              v-for="(tick, tIdx) in CLOCK_TICKS"
              :key="`t-${tIdx}`"
              :x1="tick.x1"
              :y1="tick.y1"
              :x2="tick.x2"
              :y2="tick.y2"
              :stroke-width="tick.major ? 1.35 : 0.75"
              :opacity="tick.major ? 0.9 : 0.55"
            />
          </g>
          <!-- Hour hand fixed at 12 -->
          <line x1="0" y1="0" x2="0" y2="-7.5" stroke="#efe6d4" stroke-width="2" stroke-linecap="round" />
          <!-- Minute hand sweeping toward midnight, frozen at 12:00 on static export -->
          <g data-export-transform="rotate(0)">
            <line x1="0" y1="1.2" x2="0" y2="-11.5" stroke="#d8b97c" stroke-width="1.35" stroke-linecap="round" />
            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0;0;300;330;360;360"
              keyTimes="0;0.18;0.48;0.62;0.76;1"
              dur="5.2s"
              repeatCount="indefinite"
            />
          </g>
          <circle r="1.9" fill="#efe6d4" />
        </g>

        <!-- Digit 2 -->
        <text
          x="22"
          y="16.5"
          text-anchor="middle"
          fill="#efe6d4"
          font-size="48"
          font-weight="600"
          letter-spacing="-1"
          :font-family="SANS_FONT"
        >2</text>

        <!-- Digit 7 -->
        <text
          x="61"
          y="16.5"
          text-anchor="middle"
          fill="#efe6d4"
          font-size="48"
          font-weight="600"
          letter-spacing="-1"
          :font-family="SANS_FONT"
        >7</text>
      </g>

      <!-- City Skyline rising cleanly out of card top edge (baseline y = 236) -->
      <g clip-path="url(#ms-city-clip)">
        <g transform="translate(34, 172) scale(0.97333, 1)">
          <path :d="city.backPath" fill="#1c2131" />

          <!-- Optional rotating Ferris wheel for Coastline preset -->
          <g
            v-if="city.hasWheel && city.wheelPos"
            :transform="`translate(${city.wheelPos.x}, ${city.wheelPos.y})`"
          >
            <path d="M-8,18 L0,0 L8,18" fill="none" stroke="#6d7c9c" stroke-width="1.3" stroke-linecap="round" />
            <g data-export-transform="rotate(0)">
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0"
                to="360"
                dur="32s"
                repeatCount="indefinite"
              />
              <circle :r="city.wheelPos.r" fill="#191e2e" fill-opacity="0.55" stroke="#88a3c4" stroke-width="1.15" />
              <circle :r="city.wheelPos.r - 3" fill="none" stroke="#5c6f91" stroke-width="0.6" />
              <g stroke="#6c84a6" stroke-width="0.55">
                <line v-for="spoke in 6" :key="`sp-${spoke}`" :x1="0" :y1="-city.wheelPos.r" :x2="0" :y2="city.wheelPos.r" :transform="`rotate(${(spoke - 1) * 30})`" />
              </g>
              <g fill="#e5c384">
                <circle
                  v-for="cab in 12"
                  :key="`cab-${cab}`"
                  cx="0"
                  :cy="-city.wheelPos.r"
                  r="1.1"
                  :transform="`rotate(${(cab - 1) * 30})`"
                />
              </g>
            </g>
            <circle r="1.5" fill="#efe6d4" />
          </g>

          <!-- Optional subtle filled lighthouse light beam for Coastline preset -->
          <polygon
            v-if="city.id === 'coast'"
            points="49,25.5 102,14 102,34 49,27.5"
            fill="url(#ms-lighthouse-beam)"
          />

          <path :d="city.frontPath" fill="#252b3d" fill-rule="evenodd" />

          <g fill="none" stroke="#7c8db0" stroke-opacity="0.48" stroke-width="0.72" stroke-linecap="round">
            <path v-for="(accent, aIdx) in city.accentPaths" :key="`ac-${aIdx}`" :d="accent" />
          </g>

          <g fill="#e8c786" opacity="0.76">
            <rect
              v-for="(pt, wIdx) in city.warmLights"
              :key="`wl-${wIdx}`"
              :x="pt.x"
              :y="pt.y"
              :width="pt.w ?? 2"
              height="1.5"
              rx="0.5"
            />
          </g>
          <g fill="#8bb8e8" opacity="0.58">
            <rect
              v-for="(pt, cIdx) in city.coolLights"
              :key="`cl-${cIdx}`"
              :x="pt.x"
              :y="pt.y"
              :width="pt.w ?? 2"
              height="1.5"
              rx="0.5"
            />
          </g>
        </g>
      </g>

      <!-- Snow / Osmanthus ambient sky particles -->
      <g v-if="particleMode === 'snow'" pointer-events="none">
        <g
          v-for="(flake, idx) in SNOW_FLAKES"
          :key="`ms-fl-${idx}`"
          class="ms-particle"
          :class="flake.cls"
          :style="{ animationDuration: flake.dur, animationDelay: flake.delay }"
          data-export-style-clear="true"
          :data-export-opacity="String(flake.o)"
        >
          <circle :cx="flake.x" :cy="flake.y" :r="flake.r" fill="#f1f5f9" :opacity="flake.o" />
        </g>
      </g>

      <g v-else-if="particleMode === 'osmanthus'" pointer-events="none">
        <g
          v-for="(petal, idx) in OSMANTHUS_PETALS"
          :key="`ms-os-${idx}`"
          class="ms-particle"
          :class="petal.cls"
          :style="{ animationDuration: petal.dur, animationDelay: petal.delay }"
          data-export-style-clear="true"
          data-export-opacity="0.88"
        >
          <g :transform="`translate(${petal.x}, ${petal.y}) rotate(${petal.rot}) scale(${petal.scale})`">
            <circle cx="-1.35" cy="0" r="1.25" :fill="petal.color" />
            <circle cx="1.35" cy="0" r="1.25" :fill="petal.color" />
            <circle cx="0" cy="-1.35" r="1.25" :fill="petal.color" />
            <circle cx="0" cy="1.35" r="1.25" :fill="petal.color" />
            <circle cx="0" cy="0" r="0.65" fill="#fff7da" opacity="0.85" />
          </g>
        </g>
      </g>
    </g>

    <!-- Frosted dark UI Card (inspired by Dagda.html) -->
    <rect
      x="21.5"
      y="233.5"
      width="317"
      height="129"
      rx="20.5"
      fill="#0d0e12"
      fill-opacity="0.9"
      stroke="#2a2d37"
      stroke-width="1"
    />
    <rect
      x="24"
      y="236"
      width="312"
      height="124"
      rx="18"
      fill="url(#ms-card-bg)"
      stroke="url(#ms-card-rim)"
      stroke-width="1.1"
    />

    <!-- Frost textures clipped to card body -->
    <g clip-path="url(#ms-card-clip)">
      <rect x="24" y="236" width="312" height="124" fill="url(#ms-frost-tr)" />
      <rect x="24" y="236" width="312" height="124" fill="url(#ms-frost-bl)" />
      <g stroke="#e2e8f0" stroke-width="0.6">
        <line
          v-for="(line, lIdx) in FROST_LINES"
          :key="`frl-${lIdx}`"
          :x1="line.x1"
          :y1="line.y1"
          :x2="line.x2"
          :y2="line.y2"
          :opacity="line.o"
        />
      </g>
      <g fill="#f1f5f9">
        <circle
          v-for="(dot, dIdx) in FROST_DOTS"
          :key="`frd-${dIdx}`"
          :cx="dot.x"
          :cy="dot.y"
          :r="dot.r"
          :opacity="dot.o"
        />
      </g>
      <line x1="42" y1="237.2" x2="318" y2="237.2" stroke="#f8fafc" stroke-opacity="0.2" stroke-width="0.9" />
    </g>

    <!-- Slowly undulating flat snow pile along card top edge -->
    <g transform="translate(0, 236)">
      <g data-export-transform="scale(1, 1)">
        <animateTransform
          attributeName="transform"
          type="scale"
          values="1 0.88;1 1.00;1 1.12;1 1.02;1 0.88"
          keyTimes="0;0.34;0.68;0.86;1"
          calcMode="spline"
          keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"
          dur="22s"
          repeatCount="indefinite"
        />
        <g transform="translate(0, -236)">
          <path :d="SNOW_BACK" fill="#94a3b8" fill-opacity="0.7" />
          <path :d="SNOW_MID" fill="#dce5ef" fill-opacity="0.9" />
          <path :d="SNOW_FRONT" fill="#f8fafc" fill-opacity="0.98" />
          <g fill="#ffffff">
            <circle
              v-for="(puff, pIdx) in SNOW_PUFFS"
              :key="`sp-${pIdx}`"
              :cx="puff.x"
              :cy="puff.y"
              :r="puff.r"
              :opacity="puff.o"
            />
          </g>
        </g>
      </g>
    </g>

    <!-- Card Body Content: @nickname + 2027 wish + blinking cursor -->
    <g :font-family="SANS_FONT" font-size="12.6">
      <text x="44" :y="row1Y">
        <tspan fill="#93c5fd" font-weight="600">{{ nicknameText }}</tspan>
        <tspan dx="6" fill="#f1f5f9" font-weight="500">{{ wishLines[0] }}</tspan>
        <tspan
          v-if="!hasSecondLine"
          dx="3.5"
          fill="#93c5fd"
          :font-family="MONO_FONT"
          font-size="13.5"
          font-weight="400"
          data-export-opacity="1"
        >|<animate
            attributeName="opacity"
            values="1;1;0;0;1"
            keyTimes="0;0.48;0.52;0.96;1"
            dur="1.15s"
            repeatCount="indefinite"
          /></tspan>
      </text>

      <text v-if="hasSecondLine" x="44" :y="row2Y" fill="#f1f5f9" font-weight="500">
        <tspan>{{ wishLines[1] }}</tspan>
        <tspan
          dx="3.5"
          fill="#93c5fd"
          :font-family="MONO_FONT"
          font-size="13.5"
          font-weight="400"
          data-export-opacity="1"
        >|<animate
            attributeName="opacity"
            values="1;1;0;0;1"
            keyTimes="0;0.48;0.52;0.96;1"
            dur="1.15s"
            repeatCount="indefinite"
          /></tspan>
      </text>
    </g>

    <!-- Subtle hairline divider -->
    <line x1="44" y1="319" x2="316" y2="319" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1" />

    <!-- Bottom row: 2027 Edition micro-badge & city coordinates -->
    <g>
      <path
        d="M50.5,332.5 C51.2,336 52.3,337.1 55.8,337.8 C52.3,338.5 51.2,339.6 50.5,343.1 C49.8,339.6 48.7,338.5 45.2,337.8 C48.7,337.1 49.8,336 50.5,332.5 Z"
        fill="#e2c792"
      />
      <text
        x="61"
        y="341.2"
        fill="#d6dce6"
        font-size="10.2"
        font-weight="500"
        letter-spacing="0.4"
        :font-family="SANS_FONT"
      >2027 Edition</text>

      <text
        x="316"
        y="341.2"
        text-anchor="end"
        fill="#8c96aa"
        font-size="9"
        letter-spacing="0.2"
        :font-family="MONO_FONT"
      >{{ city.shortName }} · {{ city.coords }}</text>
    </g>

    <!-- Bottom whitespace footer -->
    <text
      x="180"
      y="444"
      text-anchor="middle"
      fill="#4b5368"
      font-size="8"
      letter-spacing="2.2"
      :font-family="MONO_FONT"
    >DEC 31, 2026 — JAN 01, 2027</text>
  </svg>
</template>

<style scoped>
.ms-svg {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
</style>

<style>
.ms-particle {
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

@keyframes ms-snow-1 {
  0% { transform: translate(0px, -18px); opacity: 0; }
  14% { transform: translate(4px, 4px); opacity: 0.9; }
  76% { transform: translate(-3px, 48px); opacity: 0.85; }
  100% { transform: translate(2px, 70px); opacity: 0; }
}

@keyframes ms-snow-2 {
  0% { transform: translate(0px, -22px); opacity: 0; }
  16% { transform: translate(-5px, 2px); opacity: 0.95; }
  78% { transform: translate(4px, 54px); opacity: 0.82; }
  100% { transform: translate(-2px, 76px); opacity: 0; }
}

@keyframes ms-snow-3 {
  0% { transform: translate(0px, -14px); opacity: 0; }
  15% { transform: translate(3px, 8px); opacity: 0.9; }
  80% { transform: translate(-4px, 46px); opacity: 0.78; }
  100% { transform: translate(1px, 66px); opacity: 0; }
}

.ms-s1 { animation-name: ms-snow-1; }
.ms-s2 { animation-name: ms-snow-2; }
.ms-s3 { animation-name: ms-snow-3; }

@keyframes ms-osm-1 {
  0% { transform: translate(0px, -16px) rotate(0deg); opacity: 0; }
  15% { transform: translate(6px, 8px) rotate(70deg); opacity: 0.86; }
  76% { transform: translate(-6px, 52px) rotate(260deg); opacity: 0.78; }
  100% { transform: translate(4px, 74px) rotate(360deg); opacity: 0; }
}

@keyframes ms-osm-2 {
  0% { transform: translate(0px, -14px) rotate(20deg); opacity: 0; }
  18% { transform: translate(-7px, 10px) rotate(-60deg); opacity: 0.88; }
  80% { transform: translate(5px, 50px) rotate(-220deg); opacity: 0.76; }
  100% { transform: translate(-3px, 70px) rotate(-320deg); opacity: 0; }
}

.ms-o1 { animation-name: ms-osm-1; }
.ms-o2 { animation-name: ms-osm-2; }

@keyframes ms-burst-pop {
  0% { transform: scale(0.08); opacity: 0; }
  18% { transform: scale(0.86); opacity: 0.96; }
  62% { transform: scale(1.06); opacity: 0.88; }
  100% { transform: scale(1.22); opacity: 0; }
}

.ms-burst {
  transform-box: fill-box;
  transform-origin: center;
  animation: ms-burst-pop 1.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@media (prefers-reduced-motion: reduce) {
  .ms-particle,
  .ms-burst {
    animation: none !important;
  }
}
</style>
