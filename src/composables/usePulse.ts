import { computed, onMounted, onUnmounted, ref } from 'vue'
import messages, { batteryUnavailable, type Language, type MessageKey } from '../locales/messages'

interface HeartRateCharacteristic extends EventTarget { value: DataView | null; startNotifications(): Promise<this>; readValue(): Promise<DataView> }
interface HeartRateService { getCharacteristic(uuid: string): Promise<HeartRateCharacteristic> }
interface HeartRateGatt { connected: boolean; connect(): Promise<{ getPrimaryService(uuid: string): Promise<HeartRateService> }>; disconnect(): void }
interface HeartRateDevice extends EventTarget { name?: string; gatt?: HeartRateGatt }
interface HeartRateBluetooth { requestDevice(options: { filters: { services: string[] }[]; optionalServices: string[] }): Promise<HeartRateDevice> }
function detectLanguage(): Language {
  const stored = localStorage.getItem('pulse-language')
  if (stored === 'zh-CN' || stored === 'en' || stored === 'ja') return stored
  const candidates = navigator.languages || [navigator.language || 'en']
  for (const item of candidates) {
    const value = item.toLowerCase()
    if (value.startsWith('zh')) return 'zh-CN'
    if (value.startsWith('ja')) return 'ja'
    if (value.startsWith('en')) return 'en'
  }
  return 'en'
}
export function usePulse() {
  const lang = ref<Language>('en')
  const now = ref(new Date())
  const bpm = ref<number | null>(null)
  const values = ref<number[]>([])
  const points = ref<number[]>(Array(60).fill(0))
  const device = ref<HeartRateDevice | null>(null)
  const batteryLevel = ref<number | null>(null)
  const connected = ref(false)
  const connecting = ref(false)
  const toast = ref('')
  let timer = 0
  let toastTimer = 0
  let characteristic: HeartRateCharacteristic | null = null
  let batteryCharacteristic: HeartRateCharacteristic | null = null
  const t = (key: MessageKey) => messages[lang.value][key] || messages.en[key]
  const dateText = computed(() => `${t('date')} · ${now.value.toLocaleDateString(lang.value, { year:'numeric', month:'long', day:'numeric', weekday:'long' })}`)
  const average = computed(() => values.value.length ? Math.round(values.value.reduce((a,b)=>a+b,0)/values.value.length) : null)
  const maximum = computed(() => values.value.length ? Math.max(...values.value) : null)
  const zoneKey = computed<MessageKey>(() => !bpm.value || bpm.value < 100 ? 'low' : bpm.value < 140 ? 'aerobic' : bpm.value < 170 ? 'high' : 'peak')
  const zoneName = computed<MessageKey>(() => !bpm.value || bpm.value < 100 ? 'warm' : bpm.value < 140 ? 'fat' : bpm.value < 170 ? 'endurance' : 'sprint')
  const linePath = computed(() => 'M' + points.value.map((n,i)=>`${i*700/59},${n?105-(n-50)/150*90:95}`).join(' '))
  const areaPath = computed(() => `${linePath.value} L700 120 L0 120Z`)
  function setLanguage(value: Language) {
    lang.value = value
    localStorage.setItem('pulse-language', value)
    document.documentElement.lang = value
    document.title = t('title')
  }
  function showToast(message: string) {
    toast.value = message
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => { toast.value = '' }, 3200)
  }
  function paint(value: number) {
    bpm.value = value
    values.value = [...values.value.slice(-299), value]
    points.value = [...points.value.slice(1), value]
  }
  function onRate(event: Event) {
    const data = (event.target as HeartRateCharacteristic).value
    if (!data) return
    const flags = data.getUint8(0)
    paint(flags & 1 ? data.getUint16(1, true) : data.getUint8(1))
  }
  function onBatteryLevel(event: Event) {
    const data = (event.target as HeartRateCharacteristic).value
    if (!data || data.byteLength < 1) return
    const level = data.getUint8(0)
    batteryLevel.value = level <= 100 ? level : null
  }
  async function connect() {
    if (connected.value) { device.value?.gatt?.disconnect(); return }
    if (!('bluetooth' in navigator)) { showToast(t('noBluetooth')); return }
    connecting.value = true
    try {
      const bluetooth = (navigator as Navigator & { bluetooth: HeartRateBluetooth }).bluetooth
      device.value = await bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }], optionalServices: ['battery_service'] })
      device.value.addEventListener('gattserverdisconnected', () => {
        connected.value = false
        characteristic?.removeEventListener('characteristicvaluechanged', onRate)
        batteryCharacteristic?.removeEventListener('characteristicvaluechanged', onBatteryLevel)
        characteristic = null
        batteryCharacteristic = null
        batteryLevel.value = null
      })
      const server = await device.value.gatt!.connect()
      const service = await server.getPrimaryService('heart_rate')
      batteryLevel.value = null
      try {
        const batteryService = await server.getPrimaryService('battery_service')
        batteryCharacteristic = await batteryService.getCharacteristic('battery_level')
        const value = await batteryCharacteristic.readValue()
        if (value.byteLength > 0) {
          const level = value.getUint8(0)
          batteryLevel.value = level <= 100 ? level : null
        }
        await batteryCharacteristic.startNotifications()
        batteryCharacteristic.addEventListener('characteristicvaluechanged', onBatteryLevel)
      } catch (error) {
        batteryLevel.value = null
        if ((error as Error).name !== 'NotFoundError') showToast(batteryUnavailable[lang.value])
      }
      characteristic = await service.getCharacteristic('heart_rate_measurement')
      await characteristic.startNotifications()
      characteristic.addEventListener('characteristicvaluechanged', onRate)
      connected.value = true
      showToast(t('connectedToast') + (device.value.name || 'Bluetooth sensor'))
    } catch (error) {
      const err = error as Error
      if (err.name !== 'NotFoundError') showToast(t('connectionFailed') + (err.message || t('connectionHint')))
    } finally { connecting.value = false }
  }
  onMounted(() => {
    setLanguage(detectLanguage())
    timer = window.setInterval(() => { now.value = new Date() }, 1000)
  })
  onUnmounted(() => {
    window.clearInterval(timer)
    window.clearTimeout(toastTimer)
    characteristic?.removeEventListener('characteristicvaluechanged', onRate)
    batteryCharacteristic?.removeEventListener('characteristicvaluechanged', onBatteryLevel)
  })
  return { lang, t, now, dateText, bpm, average, maximum, zoneKey, zoneName, points, linePath, areaPath, device, batteryLevel, connected, connecting, toast, setLanguage, connect }
}
