<script setup lang="ts">
import { computed } from 'vue'
import { CITIES, getCityById } from '../data/cities'
import { pickNextQuote } from '../data/quotes'
import type { CardData, CityId } from '../types/card'

const props = defineProps<{
  modelValue: CardData
  exporting: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: CardData): void
  (e: 'export'): void
}>()

const KEYWORD_SUGGESTIONS = ['步履不停', '向内生长', '尽兴而归', '稳稳前行']

const currentCity = computed(() => getCityById(props.modelValue.cityId))

function updateField<K extends keyof CardData>(key: K, value: CardData[K]): void {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

function selectCity(cityId: CityId): void {
  updateField('cityId', cityId)
}

function handleRandomQuote(): void {
  updateField('wish2027', pickNextQuote(props.modelValue.wish2027))
}
</script>

<template>
  <section class="control-panel" aria-label="卡片参数定制">
    <div class="panel-heading">
      <h2 class="panel-title">定制内容</h2>
      <span class="panel-note">切换模板自动保留</span>
    </div>

    <!-- Nickname -->
    <div class="field">
      <div class="field-header">
        <label class="field-label" for="field-nickname">昵称</label>
        <span class="field-meta">展示为 @昵称</span>
      </div>
      <input
        id="field-nickname"
        type="text"
        class="text-input"
        :value="modelValue.nickname"
        maxlength="18"
        placeholder="@Khyron"
        autocomplete="nickname"
        @input="updateField('nickname', ($event.target as HTMLInputElement).value)"
      />
    </div>

    <!-- City presets -->
    <div class="field">
      <div class="field-header">
        <span class="field-label">城市预设</span>
        <span class="field-meta mono">{{ currentCity.coords }}</span>
      </div>
      <div class="city-grid" role="group" aria-label="选择城市天际线">
        <button
          v-for="city in CITIES"
          :key="city.id"
          type="button"
          class="city-chip"
          :class="{ active: modelValue.cityId === city.id }"
          :aria-pressed="modelValue.cityId === city.id"
          @click="selectCity(city.id)"
        >
          {{ city.name }}
        </button>
      </div>
    </div>

    <!-- 2026 Keyword -->
    <div class="field">
      <div class="field-header">
        <label class="field-label" for="field-keyword">2026 关键词</label>
        <span class="field-meta">用于时间回执单</span>
      </div>
      <input
        id="field-keyword"
        type="text"
        class="text-input"
        :value="modelValue.keyword2026"
        maxlength="12"
        placeholder="步履不停"
        @input="updateField('keyword2026', ($event.target as HTMLInputElement).value)"
      />
      <div class="suggestion-row">
        <button
          v-for="word in KEYWORD_SUGGESTIONS"
          :key="word"
          type="button"
          class="mini-chip"
          :class="{ active: modelValue.keyword2026.trim() === word }"
          @click="updateField('keyword2026', word)"
        >
          {{ word }}
        </button>
      </div>
    </div>

    <!-- 2027 Wish -->
    <div class="field">
      <div class="field-header">
        <label class="field-label" for="field-wish">2027 寄语</label>
        <button type="button" class="shuffle-btn" @click="handleRandomQuote">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M2.5 4.5h2.2l1.6 2.1M13.5 4.5h-2.2L6.3 11.5H2.5M11.7 2.8l1.8 1.7-1.8 1.7M11.7 9.8l1.8 1.7-1.8 1.7M9.7 9.4l1.6 2.1h2.2"
              fill="none"
              stroke="currentColor"
              stroke-width="1.25"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span>换一句</span>
        </button>
      </div>
      <textarea
        id="field-wish"
        class="text-area"
        rows="2"
        maxlength="36"
        :value="modelValue.wish2027"
        placeholder="愿新岁平安顺遂，仍有热爱可赴山海。"
        @input="updateField('wish2027', ($event.target as HTMLTextAreaElement).value)"
      />
      <div class="char-count">{{ modelValue.wish2027.length }} / 36</div>
    </div>

    <!-- Primary Export Action -->
    <div class="export-zone">
      <button
        id="btn-export-png"
        type="button"
        class="export-btn"
        :disabled="exporting"
        @click="emit('export')"
      >
        <span v-if="exporting" class="spinner" aria-hidden="true" />
        <svg v-else class="export-icon" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M9 2.75v8.5m0 0-3.2-3.2m3.2 3.2 3.2-3.2M3.25 12.75v1a1.5 1.5 0 0 0 1.5 1.5h8.5a1.5 1.5 0 0 0 1.5-1.5v-1"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>{{ exporting ? '正在生成高清图…' : '生成高清图' }}</span>
      </button>
      <p class="export-hint">3:4 竖版 · 1080×1440 高清 PNG · 适配微信朋友圈</p>
    </div>
  </section>
</template>

<style scoped>
.control-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: 18px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.panel-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-subtle);
}

.panel-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: 0.02em;
}

.panel-note {
  font-size: 11.5px;
  color: var(--text-muted);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.field-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-secondary);
}

.field-meta {
  font-size: 11px;
  color: var(--text-muted);
}

.field-meta.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.text-input,
.text-area {
  width: 100%;
  background: var(--bg-input);
  border: 1px solid var(--border-default);
  border-radius: 11px;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.45;
  padding: 10px 12px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.text-area {
  resize: none;
  min-height: 68px;
}

.text-input::placeholder,
.text-area::placeholder {
  color: #5b606f;
}

.text-input:focus-visible,
.text-area:focus-visible {
  outline: none;
  border-color: rgba(226, 199, 146, 0.65);
  background: #101218;
}

.city-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.city-chip {
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--border-default);
  background: rgba(255, 255, 255, 0.025);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.city-chip:hover {
  border-color: rgba(255, 255, 255, 0.22);
  color: var(--text-primary);
}

.city-chip.active {
  background: rgba(226, 199, 146, 0.12);
  border-color: rgba(226, 199, 146, 0.56);
  color: var(--accent-champagne);
}

.suggestion-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mini-chip {
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--text-muted);
  font-size: 11.5px;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.mini-chip:hover,
.mini-chip.active {
  color: var(--text-primary);
  border-color: rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.05);
}

.shuffle-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border-default);
  background: rgba(255, 255, 255, 0.03);
  color: var(--accent-champagne);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.shuffle-btn:hover {
  background: rgba(226, 199, 146, 0.1);
  border-color: rgba(226, 199, 146, 0.45);
}

.shuffle-btn svg {
  width: 13px;
  height: 13px;
}

.char-count {
  text-align: right;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--text-muted);
  margin-top: -2px;
}

.export-zone {
  padding-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.export-btn {
  height: 46px;
  border-radius: 12px;
  border: none;
  background: #ece3cf;
  color: #15161b;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease, opacity 0.2s ease;
}

.export-btn:hover:not(:disabled) {
  background: #f5eedf;
}

.export-btn:active:not(:disabled) {
  transform: scale(0.985);
}

.export-btn:disabled {
  opacity: 0.65;
  cursor: wait;
}

.export-icon {
  width: 17px;
  height: 17px;
}

.spinner {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 2px solid rgba(21, 22, 27, 0.25);
  border-top-color: #15161b;
  animation: cp-spin 0.7s linear infinite;
}

@keyframes cp-spin {
  to {
    transform: rotate(360deg);
  }
}

.export-hint {
  text-align: center;
  font-size: 11.5px;
  color: var(--text-muted);
}
</style>
