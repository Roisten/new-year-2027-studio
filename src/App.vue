<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import ControlPanel from './components/ControlPanel.vue'
import ExportModal from './components/ExportModal.vue'
import TopBar from './components/TopBar.vue'
import MiniSkylineCard from './components/cards/MiniSkylineCard.vue'
import TimeReceiptCard from './components/cards/TimeReceiptCard.vue'
import WindowNightCard from './components/cards/WindowNightCard.vue'
import { NEW_YEAR_QUOTES } from './data/quotes'
import type { CardData, SkylineParticleMode, TemplateId, WindowMood } from './types/card'
import { exportCardSvgToPng } from './utils/exportImage'

const STORAGE_KEY = 'new-year-2027-studio:card-data'

const TEMPLATE_TABS: Array<{ id: TemplateId; label: string; bg: string }> = [
  { id: 'mini-skyline', label: '微缩夜景', bg: '#121318' },
  { id: 'window-night', label: '跨年一扇窗', bg: '#131728' },
  { id: 'time-receipt', label: '时间回执单', bg: '#f3efe6' },
]

const PARTICLE_OPTIONS: Array<{ id: SkylineParticleMode; label: string }> = [
  { id: 'snow', label: '飘雪' },
  { id: 'osmanthus', label: '桂花' },
  { id: 'off', label: '关闭' },
]

const WINDOW_MOOD_OPTIONS: Array<{ id: WindowMood; label: string }> = [
  { id: 'snow', label: '初雪' },
  { id: 'meteor', label: '流星' },
  { id: 'calm', label: '静夜' },
]

function loadInitialData(): CardData {
  const defaults: CardData = {
    nickname: '@Khyron',
    cityId: 'hangzhou',
    keyword2026: '步履不停',
    wish2027: NEW_YEAR_QUOTES[0]!,
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<CardData>
    return {
      nickname: typeof parsed.nickname === 'string' ? parsed.nickname : defaults.nickname,
      cityId:
        parsed.cityId === 'hangzhou' ||
        parsed.cityId === 'shanghai' ||
        parsed.cityId === 'beijing' ||
        parsed.cityId === 'chengdu' ||
        parsed.cityId === 'shenzhen' ||
        parsed.cityId === 'coast'
          ? parsed.cityId
          : defaults.cityId,
      keyword2026: typeof parsed.keyword2026 === 'string' ? parsed.keyword2026 : defaults.keyword2026,
      wish2027: typeof parsed.wish2027 === 'string' ? parsed.wish2027 : defaults.wish2027,
    }
  } catch {
    return defaults
  }
}

const activeTemplate = ref<TemplateId>('mini-skyline')
const cardData = reactive<CardData>(loadInitialData())

// Template-specific micro-interaction states
const particleMode = ref<SkylineParticleMode>('snow')
const windowMood = ref<WindowMood>('snow')
const lampOn = ref(true)
const printNonce = ref(0)

// Template component refs
const miniSkylineRef = ref<InstanceType<typeof MiniSkylineCard> | null>(null)
const windowNightRef = ref<InstanceType<typeof WindowNightCard> | null>(null)
const timeReceiptRef = ref<InstanceType<typeof TimeReceiptCard> | null>(null)

// Export modal state
const exporting = ref(false)
const modalOpen = ref(false)
const exportedUrl = ref('')
const exportedWidth = ref(1080)
const exportedHeight = ref(1440)
const errorMessage = ref('')

watch(
  cardData,
  (val) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // Ignore storage quota or private-mode errors
    }
  },
  { deep: true },
)

const currentModel = computed<CardData>({
  get: () => cardData,
  set: (next) => {
    cardData.nickname = next.nickname
    cardData.cityId = next.cityId
    cardData.keyword2026 = next.keyword2026
    cardData.wish2027 = next.wish2027
  },
})

const exportFilename = computed(() => {
  const safeNick = (cardData.nickname.trim().replace(/^@+/, '') || '2027').replace(/[^\w\u4e00-\u9fa5-]/g, '')
  return `new-year-2027-${activeTemplate.value}-${safeNick || 'card'}.png`
})

const gestureHint = computed(() => {
  if (activeTemplate.value === 'mini-skyline') return '点击卡片上方夜空可放烟花'
  if (activeTemplate.value === 'window-night') return '点击窗台台灯可开关暖光，点击窗外夜空放烟花'
  return '点击「重新打印回执」体验出纸与盖章动效'
})

function triggerReprint(): void {
  printNonce.value += 1
}

function getActiveSvgElement(): SVGSVGElement | null {
  if (activeTemplate.value === 'mini-skyline') return miniSkylineRef.value?.getSvgElement() ?? null
  if (activeTemplate.value === 'window-night') return windowNightRef.value?.getSvgElement() ?? null
  return timeReceiptRef.value?.getSvgElement() ?? null
}

async function handleExport(): Promise<void> {
  if (exporting.value) return
  const svgEl = getActiveSvgElement()
  if (!svgEl) return

  exporting.value = true
  errorMessage.value = ''

  try {
    const activeTab = TEMPLATE_TABS.find((t) => t.id === activeTemplate.value)
    const result = await exportCardSvgToPng(svgEl, {
      width: 1080,
      height: 1440,
      backgroundColor: activeTab?.bg,
    })
    exportedUrl.value = result.dataUrl
    exportedWidth.value = result.width
    exportedHeight.value = result.height
    modalOpen.value = true
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : '生成图片失败，请稍后重试'
    window.setTimeout(() => {
      errorMessage.value = ''
    }, 3200)
  } finally {
    exporting.value = false
  }
}
</script>

<template>
  <div class="app-shell">
    <TopBar />

    <main class="studio-main">
      <!-- Preview Stage Column -->
      <div class="preview-column">
        <div class="template-tabs" role="tablist" aria-label="选择卡片模板">
          <button
            v-for="tab in TEMPLATE_TABS"
            :key="tab.id"
            :id="`tab-${tab.id}`"
            type="button"
            role="tab"
            class="template-tab"
            :class="{ active: activeTemplate === tab.id }"
            :aria-selected="activeTemplate === tab.id"
            @click="activeTemplate = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="card-stage" :class="`theme-${activeTemplate}`">
          <MiniSkylineCard
            v-if="activeTemplate === 'mini-skyline'"
            ref="miniSkylineRef"
            :data="cardData"
            :particle-mode="particleMode"
          />
          <WindowNightCard
            v-else-if="activeTemplate === 'window-night'"
            ref="windowNightRef"
            :data="cardData"
            :mood="windowMood"
            :lamp-on="lampOn"
            @toggle-lamp="lampOn = !lampOn"
          />
          <TimeReceiptCard
            v-else
            ref="timeReceiptRef"
            :data="cardData"
            :print-nonce="printNonce"
          />
        </div>

        <!-- Template-specific micro controls -->
        <div class="micro-bar">
          <div class="micro-controls">
            <template v-if="activeTemplate === 'mini-skyline'">
              <div class="segmented" role="group" aria-label="夜空氛围粒子">
                <button
                  v-for="opt in PARTICLE_OPTIONS"
                  :key="opt.id"
                  type="button"
                  class="seg-btn"
                  :class="{ active: particleMode === opt.id }"
                  :aria-pressed="particleMode === opt.id"
                  @click="particleMode = opt.id"
                >
                  {{ opt.label }}
                </button>
              </div>
            </template>

            <template v-else-if="activeTemplate === 'window-night'">
              <div class="segmented" role="group" aria-label="窗外夜色氛围">
                <button
                  v-for="opt in WINDOW_MOOD_OPTIONS"
                  :key="opt.id"
                  type="button"
                  class="seg-btn"
                  :class="{ active: windowMood === opt.id }"
                  :aria-pressed="windowMood === opt.id"
                  @click="windowMood = opt.id"
                >
                  {{ opt.label }}
                </button>
              </div>
              <button
                type="button"
                class="pill-action"
                :class="{ active: lampOn }"
                :aria-pressed="lampOn"
                @click="lampOn = !lampOn"
              >
                <span class="pill-dot" aria-hidden="true" />
                <span>{{ lampOn ? '台灯已开' : '台灯已关' }}</span>
              </button>
            </template>

            <template v-else>
              <button type="button" class="pill-action" @click="triggerReprint">
                <svg class="pill-icon" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M4.2 5.2V2.6h7.6v2.6M4.2 11.4H2.8V6.2h10.4v5.2h-1.4M4.2 9.4h7.6v4H4.2z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.25"
                    stroke-linejoin="round"
                  />
                </svg>
                <span>重新打印回执</span>
              </button>
            </template>
          </div>
          <p class="gesture-hint">{{ gestureHint }}</p>
        </div>
      </div>

      <!-- Controls Column -->
      <div class="panel-column">
        <ControlPanel
          v-model="currentModel"
          :exporting="exporting"
          @export="handleExport"
        />
      </div>
    </main>

    <footer class="studio-footer">
      New Year 2027 Studio · 纯前端扁平矢量 SVG · 零后端依赖
    </footer>

    <ExportModal
      :open="modalOpen"
      :image-url="exportedUrl"
      :filename="exportFilename"
      :width="exportedWidth"
      :height="exportedHeight"
      @close="modalOpen = false"
    />

    <div v-if="errorMessage" class="error-toast" role="alert">
      {{ errorMessage }}
    </div>
  </div>
</template>
