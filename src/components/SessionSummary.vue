<script setup lang="ts">
import type { usePulse } from '../composables/usePulse'
type Pulse = ReturnType<typeof usePulse>
defineProps<{ pulse: Pulse }>()
</script>
<template>
  <div class="below"><section class="card"><div class="session"><strong>{{ pulse.t('zone') }}</strong><span>{{ pulse.bpm.value ? pulse.t(pulse.zoneKey.value) : pulse.t('waitingData') }}</span></div><div class="zone"><div class="zonebar"><i :style="{ width: pulse.bpm.value ? `${Math.max(0, Math.min(100, (pulse.bpm.value - 60) / 130 * 100))}%` : '0%' }"/></div><span class="zone-name">{{ pulse.bpm.value ? pulse.t(pulse.zoneName.value) : pulse.t('notStarted') }}</span></div></section>
    <section class="card device"><div class="device-icon">♥</div><div class="device-details"><b>{{ pulse.device.value?.name || pulse.t('deviceNone') }}</b><span v-if="pulse.batteryLevel.value !== null" class="battery-level">{{ pulse.batteryLevel.value }}% {{ pulse.t('battery') }}</span><p>{{ pulse.t('service') }}</p></div></section></div>
</template>
