<script setup lang="ts">
import type { usePulse } from '../composables/usePulse'
type Pulse = ReturnType<typeof usePulse>
defineProps<{ pulse: Pulse }>()
</script>
<template>
  <aside class="side">
    <section class="card connect"><div class="label">{{ pulse.t('deviceConnection') }}</div><h2>{{ pulse.connected.value ? pulse.t('connectedTitle') : pulse.device.value ? pulse.t('disconnected') : pulse.t('connectTitle') }}</h2><p>{{ pulse.connected.value ? pulse.t('connectedDesc') : pulse.device.value ? pulse.t('retryDesc') : pulse.t('connectDesc') }}</p><button class="btn" @click="pulse.connect()"><span>{{ pulse.connecting.value ? pulse.t('searching') : pulse.connected.value ? pulse.t('disconnect') : pulse.device.value ? pulse.t('reconnect') : pulse.t('connectBtn') }}</span></button></section>
    <div class="metrics"><section class="card metric"><div class="label">{{ pulse.t('average') }}</div><div class="value">{{ pulse.average.value ?? '--' }} <small>BPM</small></div><small>{{ pulse.t('thisSession') }}</small></section><section class="card metric"><div class="label">{{ pulse.t('maximum') }}</div><div class="value">{{ pulse.maximum.value ?? '--' }} <small>BPM</small></div><small>{{ pulse.t('thisSession') }}</small></section></div>
  </aside>
</template>
