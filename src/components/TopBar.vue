<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const TARGET_TS = new Date(2027, 0, 1, 0, 0, 0).getTime()
const nowTs = ref(Date.now())
let timerId: number | undefined

const countdownState = computed(() => {
  const diff = TARGET_TS - nowTs.value
  if (diff <= 0) {
    return {
      arrived: true,
      text: '2027 已开启',
    }
  }
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  const hms = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  return {
    arrived: false,
    text: days > 0 ? `${days}天 ${hms}` : hms,
  }
})

onMounted(() => {
  timerId = window.setInterval(() => {
    nowTs.value = Date.now()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timerId !== undefined) window.clearInterval(timerId)
})
</script>

<template>
  <header class="top-bar">
    <div class="top-bar-inner">
      <div class="brand">
        <svg class="brand-star" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M10 2C10.9 7 13 9.1 18 10C13 10.9 10.9 13 10 18C9.1 13 7 10.9 2 10C7 9.1 9.1 7 10 2Z"
            fill="#e2c792"
          />
        </svg>
        <h1 class="brand-title">2027 · 跨年卡片</h1>
      </div>

      <div class="countdown" :class="{ arrived: countdownState.arrived }" aria-live="polite">
        <template v-if="countdownState.arrived">
          <span class="arrived-dot" aria-hidden="true" />
          <span class="countdown-text">{{ countdownState.text }}</span>
        </template>
        <template v-else>
          <span class="countdown-label">距 2027</span>
          <span class="countdown-digits">{{ countdownState.text }}</span>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.top-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(12, 13, 17, 0.86);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
}

.top-bar-inner {
  max-width: 1080px;
  height: 52px;
  margin: 0 auto;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.brand-star {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.brand-title {
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--text-primary);
  white-space: nowrap;
}

.countdown {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-subtle);
  flex-shrink: 0;
}

.countdown-label {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.02em;
}

.countdown-digits,
.countdown-text {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--accent-champagne);
  letter-spacing: 0.03em;
}

.countdown.arrived .countdown-text {
  font-family: var(--font-sans);
  letter-spacing: 0.04em;
}

.arrived-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-champagne);
}
</style>
