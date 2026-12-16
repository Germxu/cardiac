<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePulse } from './composables/usePulse'
import type { Language } from './locales/messages'
import HeartRateCard from './components/HeartRateCard.vue'
import DevicePanel from './components/DevicePanel.vue'
import SessionSummary from './components/SessionSummary.vue'
const pulse = usePulse()
const menuOpen = ref(false)
const languages: { value: Language; label: string }[] = [{ value: 'en', label: 'English' }, { value: 'zh-CN', label: '中文' }, { value: 'ja', label: '日本語' }]
const liveLabel = computed(() => pulse.connected.value ? pulse.t('connected') : pulse.device.value ? pulse.t('disconnected') : pulse.t('waiting'))
function chooseLanguage(value: Language) { pulse.setLanguage(value); menuOpen.value = false }
</script>
<template>
  <main class="shell" @click="menuOpen = false">
    <header class="top"><div class="brand"><span class="logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg></span>pulse<span class="brand-sub">/ monitor</span></div>
      <div class="top-right"><div>{{ pulse.now.value.toLocaleTimeString(pulse.lang.value, { hour12: false }) }}</div><div class="language-wrap" @click.stop><button class="language-trigger" :aria-label="pulse.t('language')" aria-haspopup="true" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg></button><div v-if="menuOpen" class="language-menu" role="radiogroup" :aria-label="pulse.t('chooseLanguage')"><button v-for="item in languages" :key="item.value" class="language-option" role="radio" :aria-checked="pulse.lang.value === item.value" @click="chooseLanguage(item.value)">{{ item.label }}</button></div></div></div>
    </header>
    <section class="intro"><div><div class="eyebrow">{{ pulse.t('eyebrow') }}</div><h1>{{ pulse.t('headline') }}</h1></div><p>{{ pulse.dateText.value }}</p></section>
    <div class="grid"><HeartRateCard :pulse="pulse" :live-label="liveLabel"/><DevicePanel :pulse="pulse"/></div>
    <SessionSummary :pulse="pulse"/><footer class="foot">{{ pulse.t('footer') }}</footer>
  </main>
  <div class="toast" :class="{ show: pulse.toast.value }" role="status" aria-live="polite">{{ pulse.toast.value }}</div>
</template>
