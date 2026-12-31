<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { isWeChatBrowser, triggerPngDownload } from '../utils/exportImage'

const props = defineProps<{
  open: boolean
  imageUrl: string
  filename: string
  width: number
  height: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const inWeChat = isWeChatBrowser()

function handleKeydown(event: KeyboardEvent): void {
  if (props.open && event.key === 'Escape') {
    emit('close')
  }
}

function handleDownload(): void {
  if (!props.imageUrl) return
  triggerPngDownload(props.imageUrl, props.filename)
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="open"
        class="modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="高清卡片预览与保存"
        @click.self="emit('close')"
      >
        <div class="modal-sheet">
          <div class="modal-header">
            <div class="save-tip">
              <svg viewBox="0 0 18 18" aria-hidden="true">
                <path
                  d="M9 12.25V4.5m0 0L6.25 7.25M9 4.5l2.75 2.75M3.5 13.75h11"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.45"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>长按下方图片保存到相册</span>
            </div>
            <button
              type="button"
              class="icon-close-btn"
              aria-label="关闭预览弹窗"
              @click="emit('close')"
            >
              <svg viewBox="0 0 18 18" aria-hidden="true">
                <path
                  d="M4.5 4.5 13.5 13.5M13.5 4.5 4.5 13.5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                />
              </svg>
            </button>
          </div>

          <div class="preview-frame">
            <img
              :src="imageUrl"
              alt="2027 跨年卡片高清预览"
              class="export-preview-img"
            />
          </div>

          <p class="spec-note">
            {{ width }} × {{ height }} px · 3x 高清无损 PNG
            <span v-if="inWeChat"> · 微信内请长按图片保存</span>
          </p>

          <div class="modal-actions">
            <button
              v-if="!inWeChat"
              id="btn-download-png"
              type="button"
              class="action-primary"
              @click="handleDownload"
            >
              直接下载高清 PNG
            </button>
            <button
              type="button"
              class="action-secondary"
              @click="emit('close')"
            >
              返回编辑
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(6, 7, 10, 0.84);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
}

.modal-sheet {
  width: 100%;
  max-width: 396px;
  max-height: calc(100vh - 36px);
  overflow-y: auto;
  background: #15171e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 20px;
  padding: 16px 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.save-tip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--accent-champagne);
}

.save-tip svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.icon-close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--border-default);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.icon-close-btn:hover {
  color: var(--text-primary);
  border-color: rgba(255, 255, 255, 0.25);
}

.icon-close-btn svg {
  width: 15px;
  height: 15px;
}

.preview-frame {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: #0d0e13;
}

/* Explicitly preserve native long-press save menu inside WeChat iOS/Android WKWebView */
.export-preview-img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 4;
  -webkit-touch-callout: default;
  user-select: auto;
  -webkit-user-select: auto;
  pointer-events: auto;
}

.spec-note {
  text-align: center;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

.modal-actions {
  display: flex;
  gap: 10px;
}

.action-primary,
.action-secondary {
  flex: 1;
  height: 42px;
  border-radius: 11px;
  font-size: 13.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.action-primary {
  border: none;
  background: #ece3cf;
  color: #15161b;
  font-weight: 600;
}

.action-primary:hover {
  background: #f5eedf;
}

.action-secondary {
  border: 1px solid var(--border-default);
  background: transparent;
  color: var(--text-primary);
}

.action-secondary:hover {
  background: rgba(255, 255, 255, 0.05);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
