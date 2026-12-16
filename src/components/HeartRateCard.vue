<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import type { usePulse } from '../composables/usePulse'
type Pulse = ReturnType<typeof usePulse>
const props = defineProps<{ pulse: Pulse; liveLabel: string }>()
interface PictureInPictureWindow extends Window { documentPictureInPicture?: { requestWindow(options?: { width?: number; height?: number }): Promise<Window> } }
const isPoppedOut = ref(false)
let popup: Window | null = null
let stopSync: (() => void) | undefined
function closePopup() {
  stopSync?.()
  stopSync = undefined
  popup?.removeEventListener('pagehide', closePopup)
  popup = null
  isPoppedOut.value = false
}
async function togglePopup() {
  if (popup) { popup.close(); return }
  const pip = (window as PictureInPictureWindow).documentPictureInPicture
  if (!pip) { alert(props.pulse.t('pipUnsupported')); return }
  try {
    popup = await pip.requestWindow({ width: 280, height: 180 })
    const doc = popup.document
    doc.title = props.pulse.t('heart')
    const style = doc.createElement('style')
    style.textContent = 'body{margin:0;background:#202a24;color:#fff;font:14px system-ui}.card{height:100vh;box-sizing:border-box;padding:18px 22px;display:flex;flex-direction:column;justify-content:center}.label,.state,.unit{color:#b9c3bc}.label{font-size:13px;text-align:center}.reading{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;margin-top:13px}.bpm{font-size:clamp(48px,min(28vw,38vh),220px);font-weight:650;letter-spacing:-5px;line-height:1;font-variant-numeric:tabular-nums}.unit{font:12px monospace;text-align:center}.state{font-size:11px;margin-top:10px;text-align:right}.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#c7cdc8;margin-right:7px}.dot.on{background:#78c936}'
    doc.head.append(style)
    const card = doc.createElement('main'); card.className = 'card'
    const label = doc.createElement('div'); label.className = 'label'
    const reading = doc.createElement('div'); reading.className = 'reading'
    const bpm = doc.createElement('strong'); bpm.className = 'bpm'
    const unit = doc.createElement('span'); unit.className = 'unit'; unit.textContent = 'BPM'
    const state = doc.createElement('div'); state.className = 'state'
    const dot = doc.createElement('i'); dot.className = 'dot'
    const text = doc.createElement('span')
    reading.append(bpm, unit); state.append(dot, text); card.append(label, reading, state); doc.body.append(card)
    const sync = () => {
      label.textContent = props.pulse.t('heart')
      bpm.textContent = String(props.pulse.bpm.value ?? '--')
      dot.className = `dot${props.pulse.connected.value ? ' on' : ''}`
      text.textContent = props.liveLabel
      doc.documentElement.lang = props.pulse.lang.value
    }
    stopSync = watch(() => [props.pulse.bpm.value, props.pulse.connected.value, props.pulse.lang.value, props.liveLabel], sync, { immediate: true })
    popup.addEventListener('pagehide', closePopup)
    isPoppedOut.value = true
  } catch (error) {
    popup = null
    console.error('Unable to open picture-in-picture window', error)
  }
}
onUnmounted(() => popup?.close())
</script>
<template>
  <section class="card hero" :aria-label="pulse.t('heart')">
    <div class="card-head"><span class="label">{{ pulse.t('heart') }}</span><div class="heart-actions"><button class="pip-button" type="button" @click="togglePopup">{{ isPoppedOut ? pulse.t('pipOpen') : pulse.t('pipButton') }}</button><span class="live"><i class="dot" :class="{ on: pulse.connected.value }"/><span>{{ liveLabel }}</span></span></div></div>
    <div class="reading"><span class="number">{{ pulse.bpm.value ?? '--' }}</span><span class="unit">BPM</span></div>
    <div class="status">{{ pulse.bpm.value ? pulse.t('deviceUpdate') : pulse.t('status') }}</div>
    <div class="chart"><svg viewBox="0 0 700 120" preserveAspectRatio="none" role="img" :aria-label="pulse.t('heart')"><defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b9f36b" stop-opacity=".28"/><stop offset="1" stop-color="#b9f36b" stop-opacity="0"/></linearGradient></defs><line x1="0" y1="25" x2="700" y2="25"/><line x1="0" y1="60" x2="700" y2="60"/><line x1="0" y1="95" x2="700" y2="95"/><path class="area" :d="pulse.areaPath.value"/><path :d="pulse.linePath.value"/></svg><div class="axis"><span>{{ pulse.t('axis60') }}</span><span>{{ pulse.t('axis40') }}</span><span>{{ pulse.t('axis20') }}</span><span>{{ pulse.t('axisNow') }}</span></div></div>
  </section>
</template>
