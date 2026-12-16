<script setup lang="ts">
import type { usePulse } from '../composables/usePulse'
type Pulse = ReturnType<typeof usePulse>
defineProps<{ pulse: Pulse; liveLabel: string }>()
</script>
<template>
  <section class="card hero" :aria-label="pulse.t('heart')">
    <div class="card-head"><span class="label">{{ pulse.t('heart') }}</span><span class="live"><i class="dot" :class="{ on: pulse.connected.value }"/><span>{{ liveLabel }}</span></span></div>
    <div class="reading"><span class="number">{{ pulse.bpm.value ?? '--' }}</span><span class="unit">BPM</span></div>
    <div class="status">{{ pulse.bpm.value ? pulse.t('deviceUpdate') : pulse.t('status') }}</div>
    <div class="chart"><svg viewBox="0 0 700 120" preserveAspectRatio="none" role="img" :aria-label="pulse.t('heart')"><defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b9f36b" stop-opacity=".28"/><stop offset="1" stop-color="#b9f36b" stop-opacity="0"/></linearGradient></defs><line x1="0" y1="25" x2="700" y2="25"/><line x1="0" y1="60" x2="700" y2="60"/><line x1="0" y1="95" x2="700" y2="95"/><path class="area" :d="pulse.areaPath.value"/><path :d="pulse.linePath.value"/></svg><div class="axis"><span>{{ pulse.t('axis60') }}</span><span>{{ pulse.t('axis40') }}</span><span>{{ pulse.t('axis20') }}</span><span>{{ pulse.t('axisNow') }}</span></div></div>
  </section>
</template>
