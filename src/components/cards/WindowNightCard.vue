<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { getCityById } from '../../data/cities'
import type { CardData, WindowMood } from '../../types/card'
import { formatAtNickname, wrapSvgText } from '../../utils/textWrap'

const props = defineProps<{
  data: CardData
  mood: WindowMood
  lampOn: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle-lamp'): void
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

const BURST_COLORS = ['#e3c28d', '#d88d82', '#8db6dc', '#c3a4cc', '#8fc0b4']

const AMBIENT_FIREWORKS = [
  { x: 112, y: 126, scale: 0.72, color: '#e3c28d', dur: '5.6s', begin: '-1.8s' },
  { x: 258, y: 128, scale: 0.8, color: '#d88d82', dur: '6.1s', begin: '-3.6s' },
]

const FIREWORK_ANGLES = Array.from({ length: 12 }, (_, idx) => {
  const rad = (idx * 30 * Math.PI) / 180
  return {
    x1: Number((Math.cos(rad) * 4.5).toFixed(2)),
    y1: Number((Math.sin(rad) * 4.5).toFixed(2)),
    x2: Number((Math.cos(rad) * 12.8).toFixed(2)),
    y2: Number((Math.sin(rad) * 12.8).toFixed(2)),
    dx: Number((Math.cos(rad) * 15.5).toFixed(2)),
    dy: Number((Math.sin(rad) * 15.5).toFixed(2)),
  }
})

const STARS = [
  { x: 76, y: 74, r: 0.9, o: 0.56 },
  { x: 104, y: 92, r: 0.65, o: 0.42 },
  { x: 138, y: 72, r: 1.0, o: 0.62 },
  { x: 162, y: 106, r: 0.7, o: 0.45 },
  { x: 196, y: 80, r: 0.85, o: 0.52 },
  { x: 224, y: 128, r: 0.65, o: 0.36 },
  { x: 274, y: 78, r: 0.95, o: 0.6 },
  { x: 288, y: 136, r: 0.7, o: 0.4 },
  { x: 84, y: 146, r: 0.75, o: 0.38 },
  { x: 144, y: 158, r: 0.65, o: 0.34 },
  { x: 210, y: 152, r: 0.8, o: 0.4 },
  { x: 266, y: 164, r: 0.7, o: 0.35 },
]

// Extra tranquil stars visible in calm mood
const CALM_STARS = [
  { x: 92, y: 118, r: 1.05, o: 0.72, dur: '4.1s', delay: '-0.5s' },
  { x: 154, y: 86, r: 0.95, o: 0.68, dur: '4.8s', delay: '-1.9s' },
  { x: 184, y: 132, r: 0.9, o: 0.6, dur: '3.9s', delay: '-2.7s' },
  { x: 238, y: 72, r: 1.1, o: 0.75, dur: '5.2s', delay: '-1.1s' },
  { x: 282, y: 114, r: 0.95, o: 0.66, dur: '4.4s', delay: '-3.0s' },
  { x: 126, y: 140, r: 0.85, o: 0.58, dur: '4.6s', delay: '-0.9s' },
]

// Fine snow drifting past the window glass
const WINDOW_SNOW = Array.from({ length: 24 }, (_, i) => {
  const x = Number((66 + ((i * 37 + (i % 4) * 11) % 228)).toFixed(1))
  const y = Number((66 + ((i * 29 + (i % 3) * 13) % 210)).toFixed(1))
  const r = i % 3 === 0 ? 1.5 : i % 3 === 1 ? 1.1 : 0.8
  const o = i % 3 === 0 ? 0.78 : i % 3 === 1 ? 0.56 : 0.38
  const dur = 8.5 + (i % 5) * 1.3
  const delay = -((i * 0.92) % dur)
  return { x, y, r, o, dur: `${dur.toFixed(1)}s`, delay: `${delay.toFixed(2)}s` }
})

const city = computed(() => getCityById(props.data.cityId))
const nicknameText = computed(() => formatAtNickname(props.data.nickname))

const wishLines = computed(() => {
  const wish = props.data.wish2027.trim() || '愿新岁平安顺遂，仍有热爱可赴山海。'
  return wrapSvgText(wish, 17.8, 3)
})

const wishStartY = computed(() => {
  if (wishLines.value.length === 1) return 386
  if (wishLines.value.length === 2) return 378
  return 368
})

function handleGlassClick(event: MouseEvent): void {
  const svg = svgRef.value
  if (!svg) return
  const ctm = svg.getScreenCTM()
  if (!ctm) return

  const pt = svg.createSVGPoint()
  pt.x = event.clientX
  pt.y = event.clientY
  const local = pt.matrixTransform(ctm.inverse())

  // Only launch fireworks inside the window pane (excluding the lamp hit zone)
  if (local.x < 58 || local.x > 302 || local.y < 56 || local.y > 236) return

  const id = ++burstCounter
  const color = BURST_COLORS[id % BURST_COLORS.length]!
  const scale = Number((0.68 + (id % 3) * 0.14).toFixed(2))
  bursts.value = [...bursts.value.slice(-7), { id, x: local.x, y: local.y, scale, color }]

  const timer = window.setTimeout(() => {
    bursts.value = bursts.value.filter((item) => item.id !== id)
  }, 1900)
  activeTimers.push(timer)
}

function handleLampClick(event: Event): void {
  event.stopPropagation()
  emit('toggle-lamp')
}

defineExpose({
  getSvgElement: () => svgRef.value,
})

onBeforeUnmount(() => {
  activeTimers.forEach((id) => window.clearTimeout(id))
})
</script>

<template>
  <svg
    ref="svgRef"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 360 480"
    class="card-svg wn-svg"
    role="img"
    aria-label="2027 跨年夜的一扇窗"
    @click="handleGlassClick"
  >
    <defs>
      <linearGradient id="wn-wall" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#14192d" />
        <stop offset="100%" stop-color="#111525" />
      </linearGradient>

      <linearGradient id="wn-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#151a39" />
        <stop offset="56%" stop-color="#1f254d" />
        <stop offset="100%" stop-color="#2c335e" />
      </linearGradient>

      <radialGradient id="wn-lamp-glow" cx="26%" cy="86%" r="58%">
        <stop offset="0%" stop-color="#f6cc84" stop-opacity="0.3" />
        <stop offset="45%" stop-color="#e9b86c" stop-opacity="0.1" />
        <stop offset="100%" stop-color="#e9b86c" stop-opacity="0" />
      </radialGradient>

      <linearGradient id="wn-lamp-beam" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#f6d594" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#f6d594" stop-opacity="0.02" />
      </linearGradient>

      <linearGradient id="wn-meteor-tail" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dce8ff" stop-opacity="0" />
        <stop offset="100%" stop-color="#f4f7ff" stop-opacity="0.88" />
      </linearGradient>

      <clipPath id="wn-glass-clip">
        <rect x="56" y="54" width="248" height="242" rx="10" />
      </clipPath>
    </defs>

    <!-- Quiet deep indigo interior wall -->
    <rect width="360" height="480" fill="url(#wn-wall)" />

    <!-- Subtle top label -->
    <text
      x="180"
      y="30"
      text-anchor="middle"
      fill="#5e6b92"
      font-size="8"
      letter-spacing="2.8"
      :font-family="MONO_FONT"
    >A QUIET WINDOW · 2027</text>

    <!-- Window outer architectural frame -->
    <rect
      x="48"
      y="46"
      width="264"
      height="254"
      rx="16"
      fill="#1b213b"
      stroke="#2f385c"
      stroke-width="1.2"
    />

    <!-- Glass viewport -->
    <g clip-path="url(#wn-glass-clip)">
      <rect x="56" y="54" width="248" height="242" fill="url(#wn-sky)" />

      <!-- Delicate flat crescent moon -->
      <g transform="translate(86, 86)">
        <circle r="10.5" fill="#f0e3c4" opacity="0.92" />
        <circle cx="4.8" cy="-3.2" r="9.6" fill="#181e3f" />
      </g>

      <!-- Baseline stars -->
      <g fill="#e5ecfb">
        <circle
          v-for="(star, idx) in STARS"
          :key="`wn-st-${idx}`"
          :cx="star.x"
          :cy="star.y"
          :r="star.r"
          :opacity="star.o"
        />
      </g>

      <!-- Mood: Calm (extra tranquil twinkling stars) -->
      <g v-if="mood === 'calm'" fill="#f4ecd8">
        <circle
          v-for="(star, idx) in CALM_STARS"
          :key="`wn-cst-${idx}`"
          :cx="star.x"
          :cy="star.y"
          :r="star.r"
          class="wn-twinkle"
          :style="{ animationDuration: star.dur, animationDelay: star.delay }"
          data-export-style-clear="true"
          :data-export-opacity="String(star.o)"
        />
      </g>

      <!-- Mood: Meteor (flat diagonal shooting stars) -->
      <g v-if="mood === 'meteor'">
        <g
          class="wn-meteor"
          style="animation-delay: -1.1s"
          data-export-style-clear="true"
          data-export-opacity="0.9"
          data-export-transform="translate(0, 0)"
        >
          <line x1="194" y1="68" x2="238" y2="91" stroke="url(#wn-meteor-tail)" stroke-width="1.35" stroke-linecap="round" />
          <circle cx="238" cy="91" r="1.55" fill="#f6f9ff" />
        </g>
        <g
          class="wn-meteor"
          style="animation-delay: -4.4s; animation-duration: 7.4s"
          data-export-style-clear="true"
          data-export-opacity="0"
        >
          <line x1="88" y1="108" x2="128" y2="130" stroke="url(#wn-meteor-tail)" stroke-width="1.1" stroke-linecap="round" />
          <circle cx="128" cy="130" r="1.25" fill="#f6f9ff" />
        </g>
      </g>

      <!-- Ambient restrained fireworks -->
      <g
        v-for="(fw, idx) in AMBIENT_FIREWORKS"
        :key="`wn-afw-${idx}`"
        :transform="`translate(${fw.x}, ${fw.y}) scale(${fw.scale})`"
      >
        <g data-export-opacity="0.86" data-export-transform="scale(1)">
          <animate
            attributeName="opacity"
            values="0;0;0.88;0.78;0;0"
            keyTimes="0;0.16;0.28;0.56;0.8;1"
            :dur="fw.dur"
            :begin="fw.begin"
            repeatCount="indefinite"
          />
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0.14;0.14;0.85;1.02;1.14;1.14"
            keyTimes="0;0.16;0.3;0.56;0.8;1"
            :dur="fw.dur"
            :begin="fw.begin"
            repeatCount="indefinite"
          />
          <g stroke-linecap="round" :stroke="fw.color" stroke-width="1.2">
            <line
              v-for="(ray, rIdx) in FIREWORK_ANGLES"
              :key="`wr-${rIdx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
            />
          </g>
          <g :fill="fw.color">
            <circle
              v-for="(ray, dIdx) in FIREWORK_ANGLES"
              :key="`wd-${dIdx}`"
              :cx="ray.dx"
              :cy="ray.dy"
              r="1.0"
            />
          </g>
          <circle r="1.6" fill="#f5ecd6" />
        </g>
      </g>

      <!-- Click-to-launch fireworks -->
      <g
        v-for="burst in bursts"
        :key="burst.id"
        :transform="`translate(${burst.x.toFixed(1)}, ${burst.y.toFixed(1)}) scale(${burst.scale})`"
        data-export-remove="true"
      >
        <g class="wn-burst">
          <g stroke-linecap="round" :stroke="burst.color" stroke-width="1.2">
            <line
              v-for="(ray, rIdx) in FIREWORK_ANGLES"
              :key="`wbr-${rIdx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
            />
          </g>
          <g :fill="burst.color">
            <circle
              v-for="(ray, dIdx) in FIREWORK_ANGLES"
              :key="`wbd-${dIdx}`"
              :cx="ray.dx"
              :cy="ray.dy"
              r="1.05"
            />
          </g>
          <circle r="1.7" fill="#f7f1e3" />
        </g>
      </g>

      <!-- Distant City Silhouette fitted cleanly inside window bottom -->
      <g transform="translate(56, 234) scale(0.82667, 0.97)">
        <path :d="city.backPath" fill="#181f3d" />
        <g
          v-if="city.hasWheel && city.wheelPos"
          :transform="`translate(${city.wheelPos.x}, ${city.wheelPos.y})`"
        >
          <path d="M-8,18 L0,0 L8,18" fill="none" stroke="#53628a" stroke-width="1.3" />
          <circle :r="city.wheelPos.r" fill="none" stroke="#697ca6" stroke-width="1.15" />
          <g stroke="#506087" stroke-width="0.6">
            <line v-for="spoke in 6" :key="`ws-${spoke}`" :x1="0" :y1="-city.wheelPos.r" :x2="0" :y2="city.wheelPos.r" :transform="`rotate(${(spoke - 1) * 30})`" />
          </g>
        </g>
        <path :d="city.frontPath" fill="#11162e" fill-rule="evenodd" />
        <g fill="#ebd091" opacity="0.68">
          <rect
            v-for="(pt, wIdx) in city.warmLights"
            :key="`wwl-${wIdx}`"
            :x="pt.x"
            :y="pt.y"
            :width="pt.w ?? 2"
            height="1.5"
            rx="0.5"
          />
        </g>
      </g>

      <!-- Mood: Snowflakes drifting past glass -->
      <g v-if="mood === 'snow'" pointer-events="none">
        <g
          v-for="(flake, idx) in WINDOW_SNOW"
          :key="`wn-sn-${idx}`"
          class="wn-snow"
          :style="{ animationDuration: flake.dur, animationDelay: flake.delay }"
          data-export-style-clear="true"
          :data-export-opacity="String(flake.o)"
        >
          <circle :cx="flake.x" :cy="flake.y" :r="flake.r" fill="#eff4ff" :opacity="flake.o" />
        </g>
      </g>

      <!-- Architectural slender window mullions -->
      <rect x="177.5" y="54" width="5" height="242" fill="#1b213b" />
      <rect x="56" y="210" width="248" height="4.5" fill="#1b213b" />

      <!-- Soft warm lamp glow wash onto inner pane -->
      <rect
        x="56"
        y="54"
        width="248"
        height="242"
        fill="url(#wn-lamp-glow)"
        class="wn-lamp-fade"
        :opacity="lampOn ? 1 : 0"
        :data-export-opacity="lampOn ? '1' : '0'"
        pointer-events="none"
      />
    </g>

    <!-- Subtle inner glass bevel line -->
    <rect
      x="56"
      y="54"
      width="248"
      height="242"
      rx="10"
      fill="none"
      stroke="#364069"
      stroke-width="0.9"
      pointer-events="none"
    />

    <!-- Minimalist Window Sill -->
    <rect x="40" y="296" width="280" height="12" rx="3" fill="#232b49" />
    <rect x="40" y="308" width="280" height="3" rx="1.5" fill="#0d1121" opacity="0.55" />
    <line
      x1="44"
      y1="296.8"
      x2="180"
      y2="296.8"
      stroke="#f2c982"
      stroke-width="1"
      class="wn-lamp-fade"
      :opacity="lampOn ? 0.36 : 0"
      :data-export-opacity="lampOn ? '0.36' : '0'"
    />

    <!-- Left Sill: Clickable Minimalist Table Lamp -->
    <g
      class="wn-lamp-hit"
      role="button"
      tabindex="0"
      :aria-label="lampOn ? '关闭窗台台灯' : '打开窗台台灯'"
      @click="handleLampClick"
      @keydown.enter.prevent="handleLampClick"
      @keydown.space.prevent="handleLampClick"
    >
      <!-- Subtle warm downward light cone -->
      <polygon
        points="82,272 110,272 124,296 68,296"
        fill="url(#wn-lamp-beam)"
        class="wn-lamp-fade"
        :opacity="lampOn ? 1 : 0"
        :data-export-opacity="lampOn ? '1' : '0'"
        pointer-events="none"
      />
      <!-- Soft warm ellipse bounce on sill -->
      <ellipse
        cx="96"
        cy="296"
        rx="28"
        ry="2.6"
        fill="#f2c678"
        class="wn-lamp-fade"
        :opacity="lampOn ? 0.24 : 0"
        :data-export-opacity="lampOn ? '0.24' : '0'"
        pointer-events="none"
      />
      <!-- Weighted base -->
      <path d="M84,296 L87.5,292 L104.5,292 L108,296 Z" fill="#465070" />
      <!-- Stem -->
      <rect x="94.6" y="271" width="2.8" height="21" fill="#596485" />
      <!-- Warm inner bulb peeking under shade -->
      <ellipse
        cx="96"
        cy="272.2"
        rx="8.5"
        ry="2.2"
        class="wn-lamp-color"
        :fill="lampOn ? '#f9d992' : '#3a425e'"
      />
      <!-- Dome shade -->
      <path
        d="M80,272 C80,259 87,254 96,254 C105,254 112,259 112,272 Z"
        class="wn-lamp-color"
        :fill="lampOn ? '#f1e1bf' : '#586280'"
      />
      <!-- Invisible generous hit box for mobile tapping -->
      <rect x="68" y="248" width="56" height="52" fill="transparent" />
    </g>

    <!-- Right Sill: Minimalist Teacup with Animated Steam -->
    <g transform="translate(256, 296)">
      <!-- Delicate rising steam wisps -->
      <g fill="none" stroke="#dce4f5" stroke-width="1.1" stroke-linecap="round">
        <path
          d="M-5,-22 Q-8,-28 -4,-34 Q-1,-38 -4,-42"
          class="wn-steam"
          style="animation-delay: -0.2s"
          data-export-style-clear="true"
          data-export-opacity="0.38"
        />
        <path
          d="M0,-23 Q3,-29 -1,-35 Q-4,-40 0,-46"
          class="wn-steam"
          style="animation-delay: -1.4s"
          data-export-style-clear="true"
          data-export-opacity="0.46"
        />
        <path
          d="M5,-22 Q8,-27 4,-32 Q2,-36 5,-40"
          class="wn-steam"
          style="animation-delay: -2.5s"
          data-export-style-clear="true"
          data-export-opacity="0.32"
        />
      </g>
      <!-- Cup handle -->
      <path d="M9,-14.5 C15,-14.5 15,-6 9,-6" fill="none" stroke="#d5cec1" stroke-width="1.8" stroke-linecap="round" />
      <!-- Ceramic cup body -->
      <path d="M-9.5,-18 L9.5,-18 L8.5,-5.5 Q8.2,-1.5 4.2,-1.5 L-4.2,-1.5 Q-8.2,-1.5 -8.5,-5.5 Z" fill="#dcd5c8" />
      <!-- Subtle flat rim band -->
      <rect x="-9.5" y="-18" width="19" height="1.8" rx="0.9" fill="#ebe5d9" />
      <!-- Minimal saucer line -->
      <rect x="-12" y="-1.5" width="24" height="1.5" rx="0.75" fill="#9ea6ba" />
    </g>

    <!-- Bottom generous whitespace & editorial typography -->
    <line x1="166" y1="340" x2="194" y2="340" stroke="#47537a" stroke-width="1" stroke-linecap="round" />

    <text
      v-for="(line, idx) in wishLines"
      :key="`wn-wl-${idx}`"
      x="180"
      :y="wishStartY + idx * 22"
      text-anchor="middle"
      fill="#eef1f7"
      font-size="13.5"
      font-weight="500"
      letter-spacing="0.35"
      :font-family="SANS_FONT"
    >{{ line }}</text>

    <text
      x="180"
      y="436"
      text-anchor="middle"
      fill="#8e9ab9"
      font-size="9.5"
      letter-spacing="0.5"
      :font-family="MONO_FONT"
    >{{ nicknameText }}  ·  {{ city.shortName }} {{ city.coords }}</text>

    <text
      x="180"
      y="458"
      text-anchor="middle"
      fill="#556184"
      font-size="8.5"
      letter-spacing="4"
      :font-family="MONO_FONT"
    >2027</text>
  </svg>
</template>

<style scoped>
.wn-svg {
  display: block;
  width: 100%;
  height: 100%;
  cursor: crosshair;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.wn-lamp-hit {
  cursor: pointer;
  outline: none;
}
</style>

<style>
.wn-lamp-fade {
  transition: opacity 0.45s ease;
}

.wn-lamp-color {
  transition: fill 0.45s ease;
}

@keyframes wn-snow-drift {
  0% { transform: translate(0px, -16px); opacity: 0; }
  18% { transform: translate(3px, 6px); opacity: 0.9; }
  80% { transform: translate(-4px, 44px); opacity: 0.8; }
  100% { transform: translate(2px, 60px); opacity: 0; }
}

.wn-snow {
  animation: wn-snow-drift linear infinite;
}

@keyframes wn-steam-rise {
  0% { transform: translateY(3px); opacity: 0; }
  25% { transform: translateY(0px); opacity: 0.5; }
  80% { transform: translateY(-10px); opacity: 0.25; }
  100% { transform: translateY(-15px); opacity: 0; }
}

.wn-steam {
  animation: wn-steam-rise 3.6s ease-in-out infinite;
}

@keyframes wn-burst-pop {
  0% { transform: scale(0.08); opacity: 0; }
  18% { transform: scale(0.85); opacity: 0.95; }
  64% { transform: scale(1.06); opacity: 0.86; }
  100% { transform: scale(1.2); opacity: 0; }
}

.wn-burst {
  transform-box: fill-box;
  transform-origin: center;
  animation: wn-burst-pop 1.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

@keyframes wn-meteor-fly {
  0% { transform: translate(-18px, -10px); opacity: 0; }
  10% { opacity: 0.92; }
  32% { transform: translate(62px, 34px); opacity: 0; }
  100% { transform: translate(62px, 34px); opacity: 0; }
}

.wn-meteor {
  animation: wn-meteor-fly 6.8s ease-out infinite;
}

@keyframes wn-twinkle {
  0%, 100% { opacity: 0.32; }
  50% { opacity: 0.85; }
}

.wn-twinkle {
  animation: wn-twinkle ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .wn-snow,
  .wn-steam,
  .wn-burst,
  .wn-meteor,
  .wn-twinkle {
    animation: none !important;
  }
}
</style>
