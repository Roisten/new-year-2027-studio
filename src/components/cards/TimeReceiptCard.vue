<script setup lang="ts">
import { computed, ref } from 'vue'
import { getCityById } from '../../data/cities'
import type { CardData } from '../../types/card'
import { formatAtNickname, generateBarcodeBars, wrapSvgText } from '../../utils/textWrap'

const props = defineProps<{
  data: CardData
  printNonce: number
}>()

const svgRef = ref<SVGSVGElement | null>(null)

const SANS_FONT =
  "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"
const MONO_FONT =
  "'SFMono-Regular', 'SF Mono', 'Menlo', 'Consolas', 'Liberation Mono', monospace"

// Paper micro-specks for subtle archival paper texture (zero heavy feTurbulence filter)
const PAPER_SPECKS = [
  { x: 6, y: 12, r: 0.55, o: 0.14 },
  { x: 24, y: 6, r: 0.45, o: 0.1 },
  { x: 38, y: 22, r: 0.6, o: 0.12 },
  { x: 14, y: 34, r: 0.5, o: 0.11 },
  { x: 31, y: 40, r: 0.45, o: 0.09 },
  { x: 42, y: 10, r: 0.5, o: 0.12 },
]

// Build crisp triangular serrated receipt path (top y=36..41, bottom y=439..444)
function buildReceiptPath(dx = 0, dy = 0): string {
  const left = 46 + dx
  const right = 314 + dx
  const top = 36 + dy
  const bottom = 444 + dy
  const toothCount = 24
  const toothW = (right - left) / toothCount
  const toothH = 5

  const pts: string[] = [`M ${left} ${top + toothH}`]
  for (let i = 0; i < toothCount; i++) {
    const midX = Number((left + (i + 0.5) * toothW).toFixed(2))
    const endX = Number((left + (i + 1) * toothW).toFixed(2))
    pts.push(`L ${midX} ${top}`)
    pts.push(`L ${endX} ${top + toothH}`)
  }
  pts.push(`L ${right} ${bottom - toothH}`)
  for (let i = toothCount - 1; i >= 0; i--) {
    const midX = Number((left + (i + 0.5) * toothW).toFixed(2))
    const endX = Number((left + i * toothW).toFixed(2))
    pts.push(`L ${midX} ${bottom}`)
    pts.push(`L ${endX} ${bottom - toothH}`)
  }
  pts.push('Z')
  return pts.join(' ')
}

const RECEIPT_PATH = buildReceiptPath(0, 0)
const RECEIPT_SHADOW_PATH = buildReceiptPath(2.5, 3)

const ICON_RAYS = Array.from({ length: 8 }, (_, idx) => {
  const rad = (idx * 45 * Math.PI) / 180
  const long = idx % 2 === 0
  return {
    x1: Number((Math.cos(rad) * 4.5).toFixed(2)),
    y1: Number((Math.sin(rad) * 4.5).toFixed(2)),
    x2: Number((Math.cos(rad) * (long ? 12 : 9)).toFixed(2)),
    y2: Number((Math.sin(rad) * (long ? 12 : 9)).toFixed(2)),
  }
})

const city = computed(() => getCityById(props.data.cityId))
const nicknameText = computed(() => formatAtNickname(props.data.nickname))
const keywordText = computed(() => props.data.keyword2026.trim() || '步履不停')
const wishLines = computed(() => {
  const wish = props.data.wish2027.trim() || '愿新岁平安顺遂，仍有热爱可赴山海。'
  return wrapSvgText(wish, 18.0, 3)
})
const barcode = computed(() => generateBarcodeBars(nicknameText.value))

// Scale barcode nicely to ~150px wide on left footer
const barcodeScale = computed(() => {
  if (barcode.value.totalWidth <= 0) return 1
  return Number(Math.min(1.12, 146 / barcode.value.totalWidth).toFixed(3))
})

const isReprinting = computed(() => props.printNonce > 0)

defineExpose({
  getSvgElement: () => svgRef.value,
})
</script>

<template>
  <svg
    ref="svgRef"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 360 480"
    class="card-svg tr-svg"
    role="img"
    aria-label="2027 时间回执单"
  >
    <defs>
      <pattern id="tr-paper-grain" width="48" height="48" patternUnits="userSpaceOnUse">
        <rect width="48" height="48" fill="#f3efe6" />
        <line x1="0" y1="16" x2="48" y2="16" stroke="#dfd7c8" stroke-width="0.4" opacity="0.28" />
        <line x1="0" y1="36" x2="48" y2="36" stroke="#dfd7c8" stroke-width="0.4" opacity="0.22" />
        <circle
          v-for="(speck, idx) in PAPER_SPECKS"
          :key="`tr-sp-${idx}`"
          :cx="speck.x"
          :cy="speck.y"
          :r="speck.r"
          fill="#a99f8d"
          :opacity="speck.o"
        />
      </pattern>

      <clipPath id="tr-slot-clip">
        <rect x="36" y="33" width="288" height="422" />
      </clipPath>
    </defs>

    <!-- Archival warm off-white paper canvas -->
    <rect width="360" height="480" fill="url(#tr-paper-grain)" />

    <!-- Subtle printer exit slot at top -->
    <rect x="38" y="31.5" width="284" height="3.2" rx="1.6" fill="#cfc7b7" />

    <!-- Receipt slip clipped under printer slot -->
    <g clip-path="url(#tr-slot-clip)">
      <g
        :key="`receipt-${printNonce}`"
        :class="{ 'tr-feed-anim': isReprinting }"
        data-export-style-clear="true"
        data-export-transform="translate(0, 0)"
      >
        <!-- Crisp flat offset paper shadow -->
        <path :d="RECEIPT_SHADOW_PATH" fill="#e1dacb" />

        <!-- Main serrated thermal receipt slip -->
        <path :d="RECEIPT_PATH" fill="#fbf8f2" stroke="#e4ddd0" stroke-width="0.6" />

        <!-- Header: minimalist line-art firework icon -->
        <g transform="translate(180, 68)">
          <g stroke="#1c1c1e" stroke-width="1.25" stroke-linecap="round">
            <line
              v-for="(ray, idx) in ICON_RAYS"
              :key="`tr-ray-${idx}`"
              :x1="ray.x1"
              :y1="ray.y1"
              :x2="ray.x2"
              :y2="ray.y2"
            />
          </g>
          <circle r="2.2" fill="#c93b2b" />
        </g>

        <text
          x="180"
          y="96"
          text-anchor="middle"
          fill="#1c1c1e"
          font-size="11.2"
          font-weight="700"
          letter-spacing="1.8"
          :font-family="MONO_FONT"
        >TIME RECEIPT · NO.2027</text>

        <text
          x="180"
          y="112"
          text-anchor="middle"
          fill="#847e73"
          font-size="8.6"
          letter-spacing="2.4"
          :font-family="SANS_FONT"
        >跨年时间结清凭证</text>

        <line x1="68" y1="126" x2="292" y2="126" stroke="#c7bfb0" stroke-width="1" stroke-dasharray="3 3" />

        <!-- Row 1: 2026 状态 -->
        <text
          x="68"
          y="147"
          fill="#7a746a"
          font-size="9.5"
          :font-family="SANS_FONT"
        >2026 状态</text>
        <text
          x="292"
          y="147"
          text-anchor="end"
          font-size="10.2"
          :font-family="SANS_FONT"
        >
          <tspan fill="#c93b2b" font-weight="600">已结清</tspan>
          <tspan fill="#a39b8e" dx="4">/</tspan>
          <tspan fill="#1c1c1e" font-weight="600" dx="4">{{ keywordText }}</tspan>
        </text>

        <line x1="68" y1="162" x2="292" y2="162" stroke="#c7bfb0" stroke-width="1" stroke-dasharray="3 3" />

        <!-- Row 2: 2027 启程 -->
        <text
          x="68"
          y="181"
          fill="#7a746a"
          font-size="9.5"
          :font-family="SANS_FONT"
        >2027 启程</text>
        <text
          v-for="(line, idx) in wishLines"
          :key="`tr-wl-${idx}`"
          x="68"
          :y="202 + idx * 19.5"
          fill="#1c1c1e"
          font-size="11.6"
          font-weight="500"
          :font-family="SANS_FONT"
        >{{ line }}</text>

        <line x1="68" y1="254" x2="292" y2="254" stroke="#c7bfb0" stroke-width="1" stroke-dasharray="3 3" />

        <!-- Rows 3-5: Swiss-grid tabular metadata -->
        <text x="68" y="276" fill="#7a746a" font-size="9.5" :font-family="SANS_FONT">签发坐标</text>
        <text x="292" y="276" text-anchor="end" fill="#1c1c1e" font-size="9.3" :font-family="MONO_FONT">{{ city.shortName }} {{ city.coords }}</text>

        <text x="68" y="299" fill="#7a746a" font-size="9.5" :font-family="SANS_FONT">签发时间</text>
        <text x="292" y="299" text-anchor="end" fill="#1c1c1e" font-size="9.3" :font-family="MONO_FONT">2026.12.31 23:59:59</text>

        <text x="68" y="322" fill="#7a746a" font-size="9.5" :font-family="SANS_FONT">持有人</text>
        <text x="292" y="322" text-anchor="end" fill="#1c1c1e" font-size="10.2" font-weight="600" :font-family="SANS_FONT">{{ nicknameText }}</text>

        <line x1="68" y1="339" x2="292" y2="339" stroke="#c7bfb0" stroke-width="1" stroke-dasharray="3 3" />

        <!-- Footer: deterministic vector barcode -->
        <g transform="translate(68, 366)">
          <g :transform="`scale(${barcodeScale}, 1)`" fill="#1c1c1e">
            <rect
              v-for="(bar, idx) in barcode.bars"
              :key="`tr-bar-${idx}`"
              :x="bar.x"
              y="0"
              :width="bar.w"
              height="30"
            />
          </g>
          <text
            :x="(barcode.totalWidth * barcodeScale) / 2"
            y="43"
            text-anchor="middle"
            fill="#7a746a"
            font-size="7.8"
            letter-spacing="1.4"
            :font-family="MONO_FONT"
          >{{ barcode.codeLabel }}</text>
        </g>

        <!-- Bottom-right Vermilion Circular Seal -->
        <g transform="translate(260, 384)">
          <g
            :key="`seal-${printNonce}`"
            :class="{ 'tr-stamp-anim': isReprinting }"
            transform="rotate(-14)"
            data-export-style-clear="true"
            data-export-opacity="1"
            data-export-transform="rotate(-14)"
          >
            <circle r="30" fill="#c93b2b" fill-opacity="0.04" stroke="#c93b2b" stroke-width="1.5" />
            <circle r="25.5" fill="none" stroke="#c93b2b" stroke-width="0.65" />
            <path
              d="M0,-19.5 C0.4,-17.3 1.1,-16.6 3.3,-16.2 C1.1,-15.8 0.4,-15.1 0,-12.9 C-0.4,-15.1 -1.1,-15.8 -3.3,-16.2 C-1.1,-16.6 -0.4,-17.3 0,-19.5 Z"
              fill="#c93b2b"
            />
            <text
              x="0"
              y="-1"
              text-anchor="middle"
              fill="#c93b2b"
              font-size="11.2"
              font-weight="700"
              letter-spacing="1.2"
              :font-family="MONO_FONT"
            >2027</text>
            <line x1="-16" y1="3.5" x2="16" y2="3.5" stroke="#c93b2b" stroke-width="0.7" />
            <text
              x="0"
              y="16"
              text-anchor="middle"
              fill="#c93b2b"
              font-size="9.6"
              font-weight="700"
              letter-spacing="1.6"
              :font-family="SANS_FONT"
            >已启程</text>
          </g>
        </g>
      </g>
    </g>

    <!-- Very quiet bottom archival footnote -->
    <text
      x="180"
      y="464"
      text-anchor="middle"
      fill="#9d9586"
      font-size="7.5"
      letter-spacing="2"
      :font-family="MONO_FONT"
    >KEEP THIS RECEIPT FOR 2027</text>
  </svg>
</template>

<style scoped>
.tr-svg {
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
}
</style>

<style>
@keyframes tr-feed-out {
  0% { transform: translateY(-416px); }
  100% { transform: translateY(0px); }
}

.tr-feed-anim {
  animation: tr-feed-out 0.88s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes tr-stamp-press {
  0% { transform: scale(1.75) rotate(-14deg); opacity: 0; }
  42% { transform: scale(0.9) rotate(-14deg); opacity: 1; }
  72% { transform: scale(1.06) rotate(-14deg); opacity: 1; }
  100% { transform: scale(1) rotate(-14deg); opacity: 1; }
}

.tr-stamp-anim {
  transform-box: fill-box;
  transform-origin: center;
  animation: tr-stamp-press 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.78s both;
}

@media (prefers-reduced-motion: reduce) {
  .tr-feed-anim,
  .tr-stamp-anim {
    animation: none !important;
  }
}
</style>
