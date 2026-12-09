<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  buildGuestCsv,
  buildInviteUrl,
  buildWhatsAppUrl,
  normalizeDomainInput,
  normalizeWhatsAppPhone,
  parseBulkGuestLines,
  renderWhatsAppMessage,
} from '../composables/useInviteLink'
import { defaultWhatsAppTemplate, invitation } from '../data/invitation'
import { copyToClipboard } from '../utils/clipboard'
import {
  GUEST_FALLBACK,
  MAX_GUEST_LENGTH,
  sanitizeGuestName,
  type EventFilter,
} from '../utils/guest'

const STORAGE_DOMAIN_KEY = 'wedding_gen_domain'
const STORAGE_TEMPLATE_KEY = 'wedding_gen_template'
const STORAGE_SENT_KEY = 'wedding_gen_sent'
const STORAGE_RECENT_KEY = 'wedding_gen_recent_guests'
const MAX_RECENT_GUESTS = 10

const defaultDomain = invitation.siteUrl.trim() || window.location.origin

/** Default (unedited) template per invitation kind; each kind can be edited separately. */
const defaultTemplates: Record<EventFilter, string> = {
  akad: defaultWhatsAppTemplate('akad'),
  both: defaultWhatsAppTemplate('both'),
  resepsi: defaultWhatsAppTemplate('resepsi'),
}

function templateStorageKey(filter: EventFilter): string {
  // Versioned so stale templates in localStorage don't shadow the new defaults.
  return `${STORAGE_TEMPLATE_KEY}:v2:${filter}`
}

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Ignore storage quota/privacy errors.
  }
}

function readSentMap(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_SENT_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {}
  } catch {
    return {}
  }
}

function writeSentMap(map: Record<string, boolean>): void {
  try {
    window.localStorage.setItem(STORAGE_SENT_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota/privacy errors.
  }
}

function readRecentGuests(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .slice(0, MAX_RECENT_GUESTS)
  } catch {
    return []
  }
}

function writeRecentGuests(list: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT_GUESTS)))
  } catch {
    // Ignore storage quota/privacy errors.
  }
}

const domainInput = ref(readStorage(STORAGE_DOMAIN_KEY) ?? defaultDomain)
const eventFilter = ref<EventFilter>(invitation.defaultEvent)
const templateText = ref(
  readStorage(templateStorageKey(invitation.defaultEvent)) ?? defaultTemplates[invitation.defaultEvent],
)
const activeTab = ref<'single' | 'bulk'>('single')
const settingsOpen = ref(false)

// Single-guest state
const singleNameInputRef = ref<HTMLInputElement | null>(null)
const singleRawName = ref('')
const singleRawPhone = ref('')
const recentGuests = ref<string[]>(readRecentGuests())
const showNextGuestBtn = ref(false)
const bubbleExpanded = ref(false)
const copyFeedback = ref<'message' | 'link' | null>(null)
let copyTimer: number | null = null

// Bulk state
const bulkRawText = ref('')
const sentMap = ref<Record<string, boolean>>(readSentMap())
const bulkCopiedKey = ref<string | null>(null)
let bulkCopyTimer: number | null = null

watch(domainInput, (val) => writeStorage(STORAGE_DOMAIN_KEY, val))
// Templates are per invitation kind: load the stored one (or its default) on switch.
watch(eventFilter, (filter) => {
  templateText.value = readStorage(templateStorageKey(filter)) ?? defaultTemplates[filter]
})
watch(templateText, (val) => writeStorage(templateStorageKey(eventFilter.value), val))
watch(sentMap, (val) => writeSentMap(val), { deep: true })

const domainCheck = computed(() => normalizeDomainInput(domainInput.value))
const effectiveOrigin = computed(() =>
  domainCheck.value.valid ? domainCheck.value.origin : defaultDomain,
)

const eventFilterLabel = computed(() => {
  if (eventFilter.value === 'akad') return 'Akad'
  if (eventFilter.value === 'resepsi') return 'Resepsi'
  return 'Keduanya'
})

/** True while the client copy for the selected invitation kind has not arrived. */
const templateTemporary = computed(
  () => invitation.whatsappTemplates[eventFilter.value].temporary === true,
)

/** Human label of the active template, shown in the preview header. */
const templateLabels: Record<EventFilter, string> = {
  akad: 'Akad nikah (teks klien)',
  resepsi: 'Resepsi (template sementara)',
  both: 'Akad & resepsi (template sementara)',
}

const domainSummaryHost = computed(() => {
  try {
    return new URL(effectiveOrigin.value).host
  } catch {
    return domainInput.value.trim() || 'Domain belum valid'
  }
})

const settingsSummary = computed(() => `${domainSummaryHost.value} · ${eventFilterLabel.value}`)

const singleSanitized = computed(() => sanitizeGuestName(singleRawName.value))
const singlePhone = computed(() => normalizeWhatsAppPhone(singleRawPhone.value))

const singleLink = computed(() =>
  buildInviteUrl(effectiveOrigin.value, singleSanitized.value.name, eventFilter.value),
)

function truncateMiddle(text: string, maxLen = 46): string {
  const chars = Array.from(text)
  if (chars.length <= maxLen) return text
  const head = Math.ceil((maxLen - 1) * 0.52)
  const tail = Math.floor((maxLen - 1) * 0.48)
  return `${chars.slice(0, head).join('')}…${chars.slice(chars.length - tail).join('')}`
}

const singleLinkDisplay = computed(() => truncateMiddle(singleLink.value, 48))

const singleMessage = computed(() =>
  renderWhatsAppMessage(templateText.value, {
    guestName: singleSanitized.value.name || GUEST_FALLBACK,
    link: singleLink.value,
    eventFilter: eventFilter.value,
  }),
)

const singleMessageLength = computed(() => Array.from(singleMessage.value).length)

interface MessageSegment {
  text: string
  bold: boolean
}

/**
 * Splits WhatsApp message text into lines of plain / *bold* segments
 * so it can be rendered safely with {{ }} without v-html.
 */
function parseWhatsAppLines(text: string): MessageSegment[][] {
  return text.split('\n').map((line) => {
    const segments: MessageSegment[] = []
    const regex = /\*([^*\n]+)\*/g
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ text: line.slice(lastIndex, match.index), bold: false })
      }
      segments.push({ text: match[1] ?? '', bold: true })
      lastIndex = regex.lastIndex
    }

    if (lastIndex < line.length) {
      segments.push({ text: line.slice(lastIndex), bold: false })
    }
    if (segments.length === 0) {
      segments.push({ text: '', bold: false })
    }
    return segments
  })
}

const singleMessageLines = computed(() => parseWhatsAppLines(singleMessage.value))

const singleDisabledReason = computed(() => {
  if (!domainCheck.value.valid) return domainCheck.value.error ?? 'Domain undangan tidak valid.'
  if (!singleSanitized.value.name) return 'Isi nama tamu terlebih dahulu.'
  if (!singlePhone.value.empty && !singlePhone.value.valid) {
    return singlePhone.value.error ?? 'Format nomor WhatsApp tidak valid.'
  }
  return ''
})

const singleActionsReady = computed(() => singleDisabledReason.value === '')

const singleWaUrl = computed(() =>
  buildWhatsAppUrl(
    singleMessage.value,
    singlePhone.value.valid && !singlePhone.value.empty ? singlePhone.value.normalized : undefined,
  ),
)

/** WhatsApp truncates very long `wa.me` links; warn above 2000 encoded characters. */
const singleWaUrlLength = computed(() => singleWaUrl.value.length)
const waLengthWarning = computed(() => singleWaUrlLength.value > 2000)

function rememberRecentGuest(name: string): void {
  const clean = name.trim()
  if (!clean) return
  const filtered = recentGuests.value.filter(
    (item) => item.toLocaleLowerCase('id-ID') !== clean.toLocaleLowerCase('id-ID'),
  )
  const next = [clean, ...filtered].slice(0, MAX_RECENT_GUESTS)
  recentGuests.value = next
  writeRecentGuests(next)
}

function handleOpenWhatsApp(): void {
  if (!singleActionsReady.value) return
  rememberRecentGuest(singleSanitized.value.name)
  showNextGuestBtn.value = true
}

async function handleNextGuest(): Promise<void> {
  singleRawName.value = ''
  singleRawPhone.value = ''
  showNextGuestBtn.value = false
  await nextTick()
  singleNameInputRef.value?.focus()
}

function selectRecentGuest(name: string): void {
  singleRawName.value = name
  showNextGuestBtn.value = false
  singleNameInputRef.value?.focus()
}

interface BulkRow {
  rowKey: string
  sentKey: string
  lineNo: number
  name: string
  truncated: boolean
  phone: ReturnType<typeof normalizeWhatsAppPhone>
  isDuplicate: boolean
  link: string
  message: string
  waUrl: string
  canOpenWa: boolean
}

const bulkRows = computed<BulkRow[]>(() => {
  const parsed = parseBulkGuestLines(bulkRawText.value)
  return parsed.map((item) => {
    const link = buildInviteUrl(effectiveOrigin.value, item.name, eventFilter.value)
    const message = renderWhatsAppMessage(templateText.value, {
      guestName: item.name,
      link,
      eventFilter: eventFilter.value,
    })
    const canOpenWa = domainCheck.value.valid && (item.phone.empty || item.phone.valid)
    const waUrl = buildWhatsAppUrl(
      message,
      item.phone.valid && !item.phone.empty ? item.phone.normalized : undefined,
    )
    const sentKey = `${eventFilter.value}::${item.name.toLocaleLowerCase('id-ID')}::${item.phone.normalized}`
    return {
      rowKey: `${item.index}-${sentKey}`,
      sentKey,
      lineNo: item.index,
      name: item.name,
      truncated: item.truncated,
      phone: item.phone,
      isDuplicate: item.isDuplicate,
      link,
      message,
      waUrl,
      canOpenWa,
    }
  })
})

const bulkTruncatedCount = computed(() => bulkRows.value.filter((r) => r.truncated).length)

const bulkDuplicateNames = computed(() => {
  const seen = new Set<string>()
  const names: string[] = []
  for (const row of bulkRows.value) {
    if (!row.isDuplicate) continue
    const k = row.name.toLocaleLowerCase('id-ID')
    if (!seen.has(k)) {
      seen.add(k)
      names.push(row.name)
    }
  }
  return names
})

const bulkSentCount = computed(
  () => bulkRows.value.filter((row) => Boolean(sentMap.value[row.sentKey])).length,
)

function resetDomain(): void {
  domainInput.value = defaultDomain
}

function resetTemplate(): void {
  templateText.value = defaultTemplates[eventFilter.value]
}

async function copySingle(kind: 'message' | 'link'): Promise<void> {
  if (!singleActionsReady.value) return
  const text = kind === 'message' ? singleMessage.value : singleLink.value
  const ok = await copyToClipboard(text)
  if (!ok) return
  rememberRecentGuest(singleSanitized.value.name)
  copyFeedback.value = kind
  if (copyTimer !== null) window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copyFeedback.value = null
  }, 1800)
}

async function copyBulkItem(rowKey: string, text: string): Promise<void> {
  const ok = await copyToClipboard(text)
  if (!ok) return
  bulkCopiedKey.value = rowKey
  if (bulkCopyTimer !== null) window.clearTimeout(bulkCopyTimer)
  bulkCopyTimer = window.setTimeout(() => {
    bulkCopiedKey.value = null
  }, 1800)
}

function toggleSent(sentKey: string, checked: boolean): void {
  sentMap.value = { ...sentMap.value, [sentKey]: checked }
}

function resetSentMarks(): void {
  sentMap.value = {}
}

function downloadCsv(): void {
  if (bulkRows.value.length === 0 || !domainCheck.value.valid) return
  const csv = buildGuestCsv(bulkRows.value.map((r) => ({ name: r.name, link: r.link })))
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'daftar-link-undangan.csv'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

let addedRobotsMeta: HTMLMetaElement | null = null
let prevRobotsContent: string | null = null
let prevTitle = ''

onMounted(() => {
  prevTitle = document.title
  document.title = 'Generator Link Undangan'

  const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
  if (existing) {
    prevRobotsContent = existing.getAttribute('content')
    existing.setAttribute('content', 'noindex, nofollow')
  } else {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    addedRobotsMeta = meta
  }
})

onBeforeUnmount(() => {
  if (copyTimer !== null) window.clearTimeout(copyTimer)
  if (bulkCopyTimer !== null) window.clearTimeout(bulkCopyTimer)
  if (prevTitle) document.title = prevTitle

  if (addedRobotsMeta) {
    addedRobotsMeta.remove()
    addedRobotsMeta = null
  } else if (prevRobotsContent !== null) {
    document
      .querySelector<HTMLMetaElement>('meta[name="robots"]')
      ?.setAttribute('content', prevRobotsContent)
  } else {
    document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.remove()
  }
})
</script>

<template>
  <main class="gen-page">
    <header class="gen-header">
      <p class="gen-header__eyebrow">Alat Internal</p>
      <h1 class="gen-header__title">Generator Link &amp; Pesan WhatsApp</h1>
      <p class="gen-header__sub">
        Undangan {{ invitation.groom.nickname }} &amp; {{ invitation.bride.nickname }}. Nama tamu
        otomatis dirapikan dan dibatasi {{ MAX_GUEST_LENGTH }} karakter.
      </p>
    </header>

    <!-- Mode Tabs at top -->
    <div class="gen-tabs" role="tablist" aria-label="Mode pembuatan link">
      <button
        type="button"
        role="tab"
        class="gen-tab"
        :class="{ 'is-active': activeTab === 'single' }"
        :aria-selected="activeTab === 'single'"
        @click="activeTab = 'single'"
      >
        Satu Tamu
      </button>
      <button
        type="button"
        role="tab"
        class="gen-tab"
        :class="{ 'is-active': activeTab === 'bulk' }"
        :aria-selected="activeTab === 'bulk'"
        @click="activeTab = 'bulk'"
      >
        Mode Massal
      </button>
    </div>

    <!-- Single Guest Mode -->
    <div v-if="activeTab === 'single'" class="gen-workspace">
      <div class="gen-workspace__main">
        <section class="gen-card" aria-labelledby="gen-single-heading">
          <h2 id="gen-single-heading" class="gen-card__title">Data Tamu</h2>

          <div class="gen-field">
            <label class="gen-label" for="gen-single-name">Nama tamu</label>
            <input
              id="gen-single-name"
              ref="singleNameInputRef"
              v-model="singleRawName"
              class="gen-input"
              type="text"
              placeholder="Contoh: Keluarga Besar Bpk. Ahmad"
            />
            <p v-if="singleSanitized.truncated" class="gen-alert gen-alert--warn" role="status">
              Nama melebihi {{ MAX_GUEST_LENGTH }} karakter dan dipotong menjadi "{{
                singleSanitized.name
              }}".
            </p>
          </div>

          <div v-if="recentGuests.length > 0" class="gen-recent" aria-label="Tamu terakhir">
            <span class="gen-recent__label">Terakhir:</span>
            <div class="gen-recent__chips">
              <button
                v-for="guest in recentGuests"
                :key="guest"
                type="button"
                class="gen-chip"
                @click="selectRecentGuest(guest)"
              >
                {{ guest }}
              </button>
            </div>
          </div>

          <div class="gen-field">
            <label class="gen-label" for="gen-single-phone">Nomor WhatsApp (opsional)</label>
            <input
              id="gen-single-phone"
              v-model="singleRawPhone"
              class="gen-input"
              type="tel"
              inputmode="tel"
              placeholder="Contoh: 0813-xxxx-xxxx atau +62 813..."
            />
            <p v-if="!singlePhone.empty && !singlePhone.valid" class="gen-alert gen-alert--error" role="alert">
              {{ singlePhone.error }}
            </p>
            <p v-else-if="!singlePhone.empty && singlePhone.valid" class="gen-hint">
              Nomor ternormalisasi: <strong>{{ singlePhone.normalized }}</strong>
            </p>
          </div>

          <div class="gen-field">
            <span class="gen-label">Tautan undangan</span>
            <div class="gen-link-box">
              <span class="gen-link-box__url" :title="singleLink">{{ singleLinkDisplay }}</span>
              <button
                type="button"
                class="gen-link-box__copy"
                :disabled="!singleActionsReady"
                @click="copySingle('link')"
              >
                {{ copyFeedback === 'link' ? 'Tersalin' : 'Salin' }}
              </button>
            </div>
          </div>

          <!-- Desktop / tablet inline action bar (hidden on mobile sticky bar) -->
          <div class="gen-actions-panel">
            <p v-if="singleDisabledReason" class="gen-disabled-reason" role="status">
              {{ singleDisabledReason }}
            </p>

            <a
              v-if="singleActionsReady"
              class="gen-btn gen-btn--wa gen-btn--full"
              :href="singleWaUrl"
              target="_blank"
              rel="noopener noreferrer"
              @click="handleOpenWhatsApp"
            >
              Buka WhatsApp
            </a>
            <button v-else type="button" class="gen-btn gen-btn--wa gen-btn--full" disabled>
              Buka WhatsApp
            </button>

            <div class="gen-actions-row">
              <button
                type="button"
                class="gen-btn gen-btn--primary"
                :disabled="!singleActionsReady"
                @click="copySingle('message')"
              >
                {{ copyFeedback === 'message' ? 'Tersalin' : 'Salin Pesan' }}
              </button>
              <button
                type="button"
                class="gen-btn gen-btn--secondary"
                :disabled="!singleActionsReady"
                @click="copySingle('link')"
              >
                {{ copyFeedback === 'link' ? 'Tersalin' : 'Salin Link' }}
              </button>
            </div>

            <button
              v-if="showNextGuestBtn"
              type="button"
              class="gen-btn gen-btn--ghost gen-btn--full"
              @click="handleNextGuest"
            >
              Tamu berikutnya
            </button>

            <p class="gen-sr-live" role="status" aria-live="polite">
              {{
                copyFeedback === 'message'
                  ? 'Pesan tersalin ke clipboard.'
                  : copyFeedback === 'link'
                    ? 'Link tersalin ke clipboard.'
                    : ''
              }}
            </p>
          </div>
        </section>
      </div>

      <!-- Right Column (Desktop sticky): WhatsApp Bubble Preview -->
      <aside class="gen-workspace__preview" aria-labelledby="gen-preview-heading">
        <section class="gen-card gen-preview-card">
          <div class="gen-field__row">
            <h2 id="gen-preview-heading" class="gen-card__title gen-card__title--compact">
              Pratinjau Pesan
            </h2>
            <span class="gen-char-count">{{ singleMessageLength }} karakter</span>
          </div>
          <p class="gen-preview__template">Template: {{ templateLabels[eventFilter] }}</p>

          <div class="gen-wa-surface">
            <div v-if="!singleSanitized.name" class="gen-wa-placeholder">
              Isi nama tamu untuk melihat pesan
            </div>

            <div
              v-else
              class="gen-wa-bubble"
              :class="{ 'is-collapsed': !bubbleExpanded }"
            >
              <p
                v-for="(line, li) in singleMessageLines"
                :key="li"
                class="gen-wa-line"
              >
                <template v-for="(seg, si) in line" :key="si">
                  <strong v-if="seg.bold">{{ seg.text }}</strong>
                  <template v-else>{{ seg.text }}</template>
                </template>
                <br v-if="line.length === 1 && line[0]?.text === ''" />
              </p>
            </div>

            <button
              v-if="singleSanitized.name && singleMessageLength > 260"
              type="button"
              class="gen-expand-btn"
              @click="bubbleExpanded = !bubbleExpanded"
            >
              {{ bubbleExpanded ? 'Lihat ringkas' : 'Lihat selengkapnya' }}
            </button>
          </div>

          <p v-if="waLengthWarning" class="gen-alert gen-alert--warn" role="status">
            Tautan WhatsApp {{ singleWaUrlLength }} karakter — melebihi 2000 dan bisa terpotong.
            Gunakan “Salin Pesan” lalu tempel di WhatsApp.
          </p>
        </section>
      </aside>
    </div>

    <!-- Bulk Mode -->
    <section v-else class="gen-card" aria-labelledby="gen-bulk-heading">
      <h2 id="gen-bulk-heading" class="gen-card__title">Daftar Tamu Massal</h2>

      <div class="gen-field">
        <label class="gen-label" for="gen-bulk-input">
          Satu tamu per baris (format: <code>Nama</code> atau <code>Nama | 08xx</code>)
        </label>
        <textarea
          id="gen-bulk-input"
          v-model="bulkRawText"
          class="gen-textarea"
          rows="6"
          placeholder="Bapak H. Ahmad &amp; Ibu | 081312345678&#10;Keluarga Besar Ibu Siti&#10;Dr. Budi Santoso | +62 812-3456-7890"
        ></textarea>
      </div>

      <p v-if="bulkTruncatedCount > 0" class="gen-alert gen-alert--warn" role="status">
        {{ bulkTruncatedCount }} nama tamu melebihi {{ MAX_GUEST_LENGTH }} karakter dan otomatis
        dipotong.
      </p>

      <p v-if="bulkDuplicateNames.length > 0" class="gen-alert gen-alert--warn" role="status">
        Peringatan nama kembar terdeteksi: {{ bulkDuplicateNames.join(', ') }}.
      </p>

      <div class="gen-bulk-toolbar">
        <p class="gen-bulk-stats">
          Terkirim: <strong>{{ bulkSentCount }} / {{ bulkRows.length }}</strong>
        </p>
        <div class="gen-bulk-tools">
          <button
            type="button"
            class="gen-btn gen-btn--secondary"
            :disabled="bulkRows.length === 0 || !domainCheck.valid"
            @click="downloadCsv"
          >
            Unduh CSV
          </button>
          <button
            type="button"
            class="gen-btn gen-btn--ghost"
            :disabled="bulkSentCount === 0"
            @click="resetSentMarks"
          >
            Reset Penanda
          </button>
        </div>
      </div>

      <p v-if="bulkRows.length === 0" class="gen-empty">
        Masukkan minimal satu baris nama tamu di atas untuk melihat daftar tautan.
      </p>

      <template v-else>
        <!-- Mobile card list (< 900px) -->
        <ul class="gen-bulk-cards" aria-label="Daftar kartu tamu">
          <li
            v-for="row in bulkRows"
            :key="row.rowKey"
            class="gen-bulk-card"
            :class="{ 'is-sent': sentMap[row.sentKey] }"
          >
            <div class="gen-bulk-card__top">
              <div class="gen-bulk-card__info">
                <span class="gen-bulk-card__name">{{ row.name }}</span>
                <span v-if="!row.phone.empty && row.phone.valid" class="gen-bulk-card__phone">
                  {{ row.phone.normalized }}
                </span>
                <span v-else-if="!row.phone.empty && !row.phone.valid" class="gen-cell-error">
                  Nomor tidak valid
                </span>
              </div>
              <label class="gen-sent-toggle">
                <input
                  type="checkbox"
                  :checked="Boolean(sentMap[row.sentKey])"
                  @change="toggleSent(row.sentKey, ($event.target as HTMLInputElement).checked)"
                />
                <span>{{ sentMap[row.sentKey] ? 'Terkirim' : 'Tandai' }}</span>
              </label>
            </div>

            <div class="gen-bulk-card__actions">
              <a
                v-if="row.canOpenWa"
                class="gen-btn gen-btn--wa gen-btn--sm"
                :href="row.waUrl"
                target="_blank"
                rel="noopener noreferrer"
                @click="toggleSent(row.sentKey, true)"
              >
                Buka WhatsApp
              </a>
              <button v-else type="button" class="gen-btn gen-btn--wa gen-btn--sm" disabled>
                Buka WhatsApp
              </button>
              <button
                type="button"
                class="gen-btn gen-btn--secondary gen-btn--sm"
                :disabled="!domainCheck.valid"
                @click="copyBulkItem(`${row.rowKey}-link`, row.link)"
              >
                {{ bulkCopiedKey === `${row.rowKey}-link` ? 'Tersalin' : 'Salin Link' }}
              </button>
              <button
                type="button"
                class="gen-btn gen-btn--ghost gen-btn--sm"
                :disabled="!domainCheck.valid"
                @click="copyBulkItem(`${row.rowKey}-msg`, row.message)"
              >
                {{ bulkCopiedKey === `${row.rowKey}-msg` ? 'Tersalin' : 'Salin Pesan' }}
              </button>
            </div>
          </li>
        </ul>

        <!-- Desktop table (>= 900px) -->
        <div class="gen-table-wrap">
          <table class="gen-table">
            <thead>
              <tr>
                <th>Terkirim</th>
                <th>Nama Tamu</th>
                <th>WhatsApp</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in bulkRows"
                :key="row.rowKey"
                :class="{ 'is-sent': sentMap[row.sentKey] }"
              >
                <td>
                  <input
                    type="checkbox"
                    :checked="Boolean(sentMap[row.sentKey])"
                    :aria-label="`Tandai ${row.name} sudah terkirim`"
                    @change="toggleSent(row.sentKey, ($event.target as HTMLInputElement).checked)"
                  />
                </td>
                <td>
                  <div class="gen-cell-name">{{ row.name }}</div>
                  <div class="gen-cell-link">{{ row.link }}</div>
                </td>
                <td>
                  <span v-if="row.phone.empty" class="gen-cell-muted">—</span>
                  <span v-else-if="row.phone.valid">{{ row.phone.normalized }}</span>
                  <span v-else class="gen-cell-error">{{ row.phone.error }}</span>
                </td>
                <td>
                  <div class="gen-cell-actions">
                    <button
                      type="button"
                      class="gen-mini-btn"
                      :disabled="!domainCheck.valid"
                      @click="copyBulkItem(`${row.rowKey}-msg`, row.message)"
                    >
                      {{ bulkCopiedKey === `${row.rowKey}-msg` ? 'Tersalin' : 'Salin Pesan' }}
                    </button>
                    <button
                      type="button"
                      class="gen-mini-btn"
                      :disabled="!domainCheck.valid"
                      @click="copyBulkItem(`${row.rowKey}-link`, row.link)"
                    >
                      {{ bulkCopiedKey === `${row.rowKey}-link` ? 'Tersalin' : 'Salin Link' }}
                    </button>
                    <a
                      v-if="row.canOpenWa"
                      class="gen-mini-btn gen-mini-btn--wa"
                      :href="row.waUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      @click="toggleSent(row.sentKey, true)"
                    >
                      Buka WA
                    </a>
                    <button v-else type="button" class="gen-mini-btn gen-mini-btn--wa" disabled>
                      Buka WA
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </section>

    <!-- Collapsible Settings Accordion (closed by default) -->
    <section class="gen-card gen-accordion" aria-labelledby="gen-settings-toggle">
      <button
        id="gen-settings-toggle"
        type="button"
        class="gen-accordion__trigger"
        :aria-expanded="settingsOpen"
        aria-controls="gen-settings-body"
        @click="settingsOpen = !settingsOpen"
      >
        <div class="gen-accordion__head">
          <span class="gen-card__title gen-card__title--compact">Pengaturan</span>
          <span class="gen-accordion__summary">
            {{ settingsSummary }}
            <span
              v-if="domainCheck.valid && domainCheck.isLocalWarning"
              class="gen-local-badge"
            >
              Lokal
            </span>
          </span>
        </div>
        <span class="gen-accordion__chevron" aria-hidden="true">
          {{ settingsOpen ? '▲' : '▼' }}
        </span>
      </button>

      <div v-if="settingsOpen" id="gen-settings-body" class="gen-accordion__body">
        <div class="gen-field">
          <div class="gen-field__row">
            <label class="gen-label" for="gen-domain">Domain undangan</label>
            <button type="button" class="gen-link-btn" @click="resetDomain">Reset default</button>
          </div>
          <input
            id="gen-domain"
            v-model="domainInput"
            class="gen-input"
            type="url"
            inputmode="url"
            placeholder="https://undangan.contoh.id"
            autocomplete="url"
          />
          <p v-if="!domainCheck.valid" class="gen-alert gen-alert--error" role="alert">
            {{ domainCheck.error }}
          </p>
          <p v-else-if="domainCheck.isLocalWarning" class="gen-alert gen-alert--warn" role="status">
            Peringatan: domain mengarah ke alamat lokal/privat ({{ domainCheck.origin }}). Ganti ke
            domain publik sebelum membagikan link ke tamu.
          </p>
        </div>

        <fieldset class="gen-field gen-fieldset">
          <legend class="gen-label">Jenis undangan</legend>
          <div class="gen-seg" role="radiogroup" aria-label="Jenis undangan">
            <label class="gen-seg__item" :class="{ 'is-active': eventFilter === 'both' }">
              <input v-model="eventFilter" type="radio" name="eventFilter" value="both" />
              <span>Keduanya</span>
            </label>
            <label class="gen-seg__item" :class="{ 'is-active': eventFilter === 'akad' }">
              <input v-model="eventFilter" type="radio" name="eventFilter" value="akad" />
              <span>Akad</span>
            </label>
            <label class="gen-seg__item" :class="{ 'is-active': eventFilter === 'resepsi' }">
              <input v-model="eventFilter" type="radio" name="eventFilter" value="resepsi" />
              <span>Resepsi</span>
            </label>
          </div>
        </fieldset>

        <div class="gen-field">
          <div class="gen-field__row">
            <label class="gen-label" for="gen-template">
              Template pesan WhatsApp
              <span v-if="templateTemporary" class="gen-badge">template sementara</span>
            </label>
            <button type="button" class="gen-link-btn" @click="resetTemplate">
              Reset ke default
            </button>
          </div>
          <textarea
            id="gen-template"
            v-model="templateText"
            class="gen-textarea"
            rows="7"
          ></textarea>
          <p class="gen-hint">
            Placeholder: <code>&#123;&#123;nama&#125;&#125;</code>,
            <code>&#123;&#123;link&#125;&#125;</code>,
            <code>&#123;&#123;mempelai&#125;&#125;</code>,
            <code>&#123;&#123;acara&#125;&#125;</code>. Jalur akad juga memakai placeholder
            data undangan (bismillah, ayat, tanggal, waktu, dst.).
          </p>
        </div>
      </div>
    </section>

    <!-- Mobile Sticky Bottom Action Bar (Single mode only, < 900px) -->
    <div v-if="activeTab === 'single'" class="gen-sticky-bar">
      <p v-if="singleDisabledReason" class="gen-disabled-reason gen-disabled-reason--bar" role="status">
        {{ singleDisabledReason }}
      </p>

      <a
        v-if="singleActionsReady"
        class="gen-btn gen-btn--wa gen-btn--full"
        :href="singleWaUrl"
        target="_blank"
        rel="noopener noreferrer"
        @click="handleOpenWhatsApp"
      >
        Buka WhatsApp
      </a>
      <button v-else type="button" class="gen-btn gen-btn--wa gen-btn--full" disabled>
        Buka WhatsApp
      </button>

      <div class="gen-actions-row">
        <button
          type="button"
          class="gen-btn gen-btn--primary"
          :disabled="!singleActionsReady"
          @click="copySingle('message')"
        >
          {{ copyFeedback === 'message' ? 'Tersalin' : 'Salin Pesan' }}
        </button>
        <button
          type="button"
          class="gen-btn gen-btn--secondary"
          :disabled="!singleActionsReady"
          @click="copySingle('link')"
        >
          {{ copyFeedback === 'link' ? 'Tersalin' : 'Salin Link' }}
        </button>
      </div>

      <button
        v-if="showNextGuestBtn"
        type="button"
        class="gen-btn gen-btn--ghost gen-btn--full"
        @click="handleNextGuest"
      >
        Tamu berikutnya
      </button>
    </div>
  </main>
</template>

<style scoped>
.gen-page {
  min-height: 100vh;
  padding: 1.5rem 1rem calc(9.5rem + env(safe-area-inset-bottom));
  background: var(--color-cream);
  color: var(--color-ink);
  font-family: var(--font-body);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.gen-header,
.gen-tabs,
.gen-workspace,
.gen-card {
  width: 100%;
  max-width: 58rem;
}

.gen-header {
  text-align: center;
  padding: 0.25rem 0.5rem;
}

.gen-header__eyebrow {
  margin: 0 0 0.25rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-maroon);
}

.gen-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(1.5rem, 5.2vw, 2.25rem);
  color: var(--color-maroon);
  line-height: 1.2;
}

.gen-header__sub {
  margin: 0.35rem auto 0;
  max-width: 38rem;
  font-size: 0.875rem;
  color: #3f464d;
  line-height: 1.45;
}

.gen-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.gen-tab {
  min-height: 44px;
  padding: 0.65rem 1rem;
  border-radius: 0.85rem;
  border: 1.5px solid rgba(100, 31, 43, 0.28);
  background: #ffffff;
  color: var(--color-maroon);
  font-family: var(--font-body);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.gen-tab.is-active {
  background: var(--color-maroon);
  border-color: var(--color-maroon);
  color: #ffffff;
}

.gen-workspace {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.gen-workspace__main,
.gen-workspace__preview {
  width: 100%;
}

.gen-card {
  background: #ffffff;
  border: 1px solid rgba(100, 31, 43, 0.14);
  border-radius: 1rem;
  padding: 1.15rem;
  box-shadow: 0 6px 20px rgba(45, 16, 22, 0.06);
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.gen-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: 1.25rem;
  color: var(--color-maroon);
}

.gen-card__title--compact {
  font-size: 1.1rem;
}

.gen-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.gen-fieldset {
  border: 0;
  margin: 0;
  padding: 0;
}

.gen-field__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.gen-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-ink);
}

.gen-badge {
  display: inline-block;
  margin-left: 0.4rem;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  border: 1px solid rgba(156, 125, 77, 0.55);
  background: rgba(156, 125, 77, 0.14);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #7a5a24;
  vertical-align: middle;
}

.gen-link-btn {
  border: 0;
  background: transparent;
  padding: 0.2rem 0.35rem;
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-maroon);
  text-decoration: underline;
  cursor: pointer;
}

.gen-input,
.gen-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.65rem 0.85rem;
  border: 1.5px solid rgba(100, 31, 43, 0.28);
  border-radius: 0.65rem;
  background: #fcfaf7;
  color: var(--color-ink);
  font-family: var(--font-body);
  font-size: 0.92rem;
}

.gen-textarea {
  resize: vertical;
  line-height: 1.5;
}

.gen-input:focus-visible,
.gen-textarea:focus-visible,
.gen-tab:focus-visible,
.gen-btn:focus-visible,
.gen-chip:focus-visible,
.gen-accordion__trigger:focus-visible,
.gen-link-box__copy:focus-visible,
.gen-expand-btn:focus-visible {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 2px;
}

.gen-recent {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.gen-recent__label {
  font-size: 0.76rem;
  font-weight: 600;
  color: #4b5563;
}

.gen-recent__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.gen-chip {
  padding: 0.3rem 0.65rem;
  border-radius: 999px;
  border: 1px solid rgba(100, 31, 43, 0.28);
  background: #faf5ef;
  color: var(--color-maroon);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 500;
  cursor: pointer;
}

.gen-chip:hover {
  background: #f2e8dc;
}

.gen-link-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.45rem 0.4rem 0.75rem;
  border: 1.5px solid rgba(100, 31, 43, 0.24);
  border-radius: 0.65rem;
  background: #faf6f0;
}

.gen-link-box__url {
  flex: 1;
  min-width: 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.8rem;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gen-link-box__copy {
  flex-shrink: 0;
  min-height: 36px;
  padding: 0.35rem 0.8rem;
  border-radius: 0.45rem;
  border: 1px solid var(--color-maroon);
  background: #ffffff;
  color: var(--color-maroon);
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.gen-link-box__copy:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* Segmented radiogroup (full-width, >= 44px touch target) */
.gen-seg {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.4rem;
}

.gen-seg__item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.5rem 0.6rem;
  border-radius: 0.65rem;
  border: 1.5px solid rgba(100, 31, 43, 0.28);
  background: #fcfaf7;
  color: var(--color-ink);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease;
}

.gen-seg__item input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.gen-seg__item.is-active {
  background: var(--color-maroon);
  border-color: var(--color-maroon);
  color: #ffffff;
  font-weight: 600;
}

.gen-seg__item:has(input:focus-visible) {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 2px;
}

/* Alerts & Hints (contrast >= 4.5:1) */
.gen-hint {
  margin: 0;
  font-size: 0.78rem;
  color: #4b5563;
  line-height: 1.45;
}

.gen-alert {
  margin: 0;
  padding: 0.55rem 0.75rem;
  border-radius: 0.55rem;
  font-size: 0.8rem;
  line-height: 1.45;
}

.gen-alert--warn {
  background: #fef3c7;
  color: #78350f;
}

.gen-alert--error {
  background: #fde8e8;
  color: #7f1d1d;
}

.gen-char-count {
  font-size: 0.76rem;
  font-variant-numeric: tabular-nums;
  color: #4b5563;
}

.gen-preview__template {
  margin: 0.15rem 0 0.6rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: #7a5a24;
}

/* WhatsApp Bubble Preview */
.gen-wa-surface {
  padding: 0.85rem;
  border-radius: 0.85rem;
  background: #efeae2;
  border: 1px solid rgba(100, 31, 43, 0.12);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.gen-wa-placeholder {
  padding: 1.25rem 0.9rem;
  border-radius: 0.75rem;
  background: #ffffff;
  color: #525960;
  font-size: 0.86rem;
  text-align: center;
}

.gen-wa-bubble {
  padding: 0.85rem 0.95rem;
  border-radius: 0.25rem 0.85rem 0.85rem 0.85rem;
  background: #e7ffdb;
  color: #111827;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  font-size: 0.86rem;
  line-height: 1.52;
  overflow-wrap: anywhere;
}

.gen-wa-bubble.is-collapsed {
  max-height: 18rem;
  overflow-y: auto;
}

.gen-wa-line {
  margin: 0 0 0.2rem;
}

.gen-wa-line:last-child {
  margin-bottom: 0;
}

.gen-expand-btn {
  align-self: flex-start;
  border: 0;
  background: transparent;
  padding: 0.2rem 0.25rem;
  color: var(--color-maroon);
  font-family: var(--font-body);
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}

/* Action buttons */
.gen-actions-panel {
  display: none;
  flex-direction: column;
  gap: 0.55rem;
  padding-top: 0.25rem;
}

.gen-actions-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

.gen-disabled-reason {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 500;
  color: #7f1d1d;
  text-align: center;
}

.gen-disabled-reason--bar {
  font-size: 0.74rem;
}

.gen-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.65rem 1rem;
  border-radius: 999px;
  border: 1.5px solid transparent;
  font-family: var(--font-body);
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.gen-btn--full {
  width: 100%;
}

.gen-btn--sm {
  min-height: 38px;
  padding: 0.45rem 0.75rem;
  font-size: 0.8rem;
}

.gen-btn:active:not(:disabled) {
  transform: scale(0.985);
}

.gen-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

.gen-btn--primary {
  background: var(--color-maroon);
  color: #ffffff;
}

.gen-btn--secondary {
  background: #ffffff;
  border-color: var(--color-maroon);
  color: var(--color-maroon);
}

.gen-btn--wa {
  background: #146c37;
  color: #ffffff;
}

.gen-btn--ghost {
  background: transparent;
  border-color: rgba(100, 31, 43, 0.32);
  color: var(--color-maroon);
}

.gen-sr-live {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* Mobile sticky action bar */
.gen-sticky-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: 0.65rem 1rem calc(0.65rem + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.96);
  border-top: 1px solid rgba(100, 31, 43, 0.16);
  box-shadow: 0 -6px 20px rgba(45, 16, 22, 0.08);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

/* Settings Accordion */
.gen-accordion {
  padding: 0;
  gap: 0;
  overflow: hidden;
}

.gen-accordion__trigger {
  width: 100%;
  min-height: 52px;
  padding: 0.85rem 1.15rem;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  text-align: left;
  cursor: pointer;
}

.gen-accordion__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem 0.75rem;
  min-width: 0;
}

.gen-accordion__summary {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.82rem;
  color: #4b5563;
}

.gen-local-badge {
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  background: #fef3c7;
  color: #78350f;
  font-size: 0.7rem;
  font-weight: 700;
}

.gen-accordion__chevron {
  font-size: 0.75rem;
  color: var(--color-maroon);
}

.gen-accordion__body {
  padding: 0 1.15rem 1.15rem;
  border-top: 1px solid rgba(100, 31, 43, 0.1);
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

/* Bulk Mode */
.gen-bulk-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.gen-bulk-stats {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-ink);
}

.gen-bulk-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.gen-empty {
  margin: 0;
  padding: 1.25rem;
  text-align: center;
  font-size: 0.88rem;
  color: #4b5563;
  background: #faf6f0;
  border-radius: 0.65rem;
}

.gen-bulk-cards {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.gen-bulk-card {
  padding: 0.85rem;
  border-radius: 0.75rem;
  border: 1px solid rgba(100, 31, 43, 0.16);
  background: #fcfaf7;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.gen-bulk-card.is-sent {
  background: #eef7f0;
  border-color: rgba(20, 108, 55, 0.25);
}

.gen-bulk-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.6rem;
}

.gen-bulk-card__info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.gen-bulk-card__name {
  font-weight: 600;
  font-size: 0.92rem;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.gen-bulk-card__phone {
  font-size: 0.8rem;
  color: #4b5563;
}

.gen-sent-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-maroon);
  cursor: pointer;
}

.gen-bulk-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.gen-table-wrap {
  display: none;
  overflow-x: auto;
}

.gen-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.84rem;
}

.gen-table th,
.gen-table td {
  padding: 0.65rem 0.55rem;
  border-bottom: 1px solid rgba(100, 31, 43, 0.12);
  text-align: left;
  vertical-align: top;
}

.gen-table th {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-maroon);
}

.gen-table tr.is-sent {
  background: #f2f9f4;
}

.gen-cell-name {
  font-weight: 600;
  color: var(--color-ink);
}

.gen-cell-link {
  max-width: 20rem;
  overflow-wrap: anywhere;
  font-size: 0.75rem;
  color: #4b5563;
}

.gen-cell-muted {
  color: #6b7280;
}

.gen-cell-error {
  color: #7f1d1d;
  font-size: 0.78rem;
  font-weight: 500;
}

.gen-cell-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.gen-mini-btn {
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  border: 1px solid rgba(100, 31, 43, 0.35);
  background: #ffffff;
  color: var(--color-maroon);
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.gen-mini-btn--wa {
  background: #146c37;
  border-color: #146c37;
  color: #ffffff;
}

.gen-mini-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (min-width: 900px) {
  .gen-page {
    padding: 2rem 1.5rem 3.5rem;
  }

  .gen-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;
    gap: 1.25rem;
  }

  .gen-workspace__preview {
    position: sticky;
    top: 1.5rem;
  }

  .gen-actions-panel {
    display: flex;
  }

  .gen-sticky-bar {
    display: none;
  }

  .gen-bulk-cards {
    display: none;
  }

  .gen-table-wrap {
    display: block;
  }
}
</style>
