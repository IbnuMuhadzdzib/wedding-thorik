<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import {
  buildGuestCsv,
  buildInviteUrl,
  buildWhatsAppUrl,
  normalizeDomainInput,
  normalizeWhatsAppPhone,
  parseBulkGuestLines,
  renderWhatsAppMessage,
} from '../composables/useInviteLink'
import { invitation } from '../data/invitation'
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

const defaultDomain = invitation.siteUrl.trim() || window.location.origin
const defaultTemplate = invitation.whatsappTemplate.join('\n')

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

const domainInput = ref(readStorage(STORAGE_DOMAIN_KEY) ?? defaultDomain)
const eventFilter = ref<EventFilter>('both')
const templateText = ref(readStorage(STORAGE_TEMPLATE_KEY) ?? defaultTemplate)
const activeTab = ref<'single' | 'bulk'>('single')

// Single-guest state
const singleRawName = ref('')
const singleRawPhone = ref('')
const copyFeedback = ref<'message' | 'link' | null>(null)
let copyTimer: number | null = null

// Bulk state
const bulkRawText = ref('')
const sentMap = ref<Record<string, boolean>>(readSentMap())
const bulkCopiedKey = ref<string | null>(null)
let bulkCopyTimer: number | null = null

watch(domainInput, (val) => writeStorage(STORAGE_DOMAIN_KEY, val))
watch(templateText, (val) => writeStorage(STORAGE_TEMPLATE_KEY, val))
watch(sentMap, (val) => writeSentMap(val), { deep: true })

const domainCheck = computed(() => normalizeDomainInput(domainInput.value))
const effectiveOrigin = computed(() =>
  domainCheck.value.valid ? domainCheck.value.origin : defaultDomain,
)

const singleSanitized = computed(() => sanitizeGuestName(singleRawName.value))
const singlePhone = computed(() => normalizeWhatsAppPhone(singleRawPhone.value))

const singleLink = computed(() =>
  buildInviteUrl(effectiveOrigin.value, singleSanitized.value.name, eventFilter.value),
)

const singleMessage = computed(() =>
  renderWhatsAppMessage(templateText.value, {
    guestName: singleSanitized.value.name || GUEST_FALLBACK,
    link: singleLink.value,
    eventFilter: eventFilter.value,
  }),
)

const singleMessageLength = computed(() => Array.from(singleMessage.value).length)

const singleCanOpenWa = computed(
  () => domainCheck.value.valid && (singlePhone.value.empty || singlePhone.value.valid),
)

const singleWaUrl = computed(() =>
  buildWhatsAppUrl(
    singleMessage.value,
    singlePhone.value.valid && !singlePhone.value.empty ? singlePhone.value.normalized : undefined,
  ),
)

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
  templateText.value = defaultTemplate
}

async function copySingle(kind: 'message' | 'link'): Promise<void> {
  const text = kind === 'message' ? singleMessage.value : singleLink.value
  const ok = await copyToClipboard(text)
  if (!ok) return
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

    <section class="gen-card" aria-labelledby="gen-settings-heading">
      <h2 id="gen-settings-heading" class="gen-card__title">Pengaturan Tautan &amp; Pesan</h2>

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
            <span>Akad saja</span>
          </label>
          <label class="gen-seg__item" :class="{ 'is-active': eventFilter === 'resepsi' }">
            <input v-model="eventFilter" type="radio" name="eventFilter" value="resepsi" />
            <span>Resepsi saja</span>
          </label>
        </div>
      </fieldset>

      <div class="gen-field">
        <div class="gen-field__row">
          <label class="gen-label" for="gen-template">Template pesan WhatsApp</label>
          <button type="button" class="gen-link-btn" @click="resetTemplate">
            Reset ke default
          </button>
        </div>
        <textarea
          id="gen-template"
          v-model="templateText"
          class="gen-textarea"
          rows="8"
        ></textarea>
        <p class="gen-hint">
          Placeholder tersedia: <code>&#123;&#123;nama&#125;&#125;</code>,
          <code>&#123;&#123;mempelai&#125;&#125;</code>,
          <code>&#123;&#123;acara&#125;&#125;</code>,
          <code>&#123;&#123;link&#125;&#125;</code>.
        </p>
      </div>
    </section>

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
    <section
      v-if="activeTab === 'single'"
      class="gen-card"
      aria-labelledby="gen-single-heading"
    >
      <h2 id="gen-single-heading" class="gen-card__title">Buat Link untuk Satu Tamu</h2>

      <div class="gen-grid-2">
        <div class="gen-field">
          <label class="gen-label" for="gen-single-name">Nama tamu</label>
          <input
            id="gen-single-name"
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
      </div>

      <div class="gen-field">
        <span class="gen-label">Tautan undangan</span>
        <div class="gen-link-preview">{{ singleLink }}</div>
      </div>

      <div class="gen-field">
        <div class="gen-field__row">
          <span class="gen-label">Pratinjau pesan WhatsApp</span>
          <span class="gen-char-count">{{ singleMessageLength }} karakter</span>
        </div>
        <pre class="gen-msg-preview">{{ singleMessage }}</pre>
      </div>

      <div class="gen-actions">
        <button
          type="button"
          class="gen-btn gen-btn--primary"
          :disabled="!domainCheck.valid"
          @click="copySingle('message')"
        >
          {{ copyFeedback === 'message' ? 'Pesan tersalin!' : 'Salin Pesan' }}
        </button>
        <button
          type="button"
          class="gen-btn gen-btn--secondary"
          :disabled="!domainCheck.valid"
          @click="copySingle('link')"
        >
          {{ copyFeedback === 'link' ? 'Link tersalin!' : 'Salin Link' }}
        </button>
        <a
          v-if="singleCanOpenWa"
          class="gen-btn gen-btn--wa"
          :href="singleWaUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          Buka WhatsApp
        </a>
        <button v-else type="button" class="gen-btn gen-btn--wa" disabled>
          Buka WhatsApp
        </button>
      </div>
    </section>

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
          rows="7"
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

      <div v-else class="gen-table-wrap">
        <table class="gen-table">
          <thead>
            <tr>
              <th>Terkirim</th>
              <th>Tamu</th>
              <th>Tautan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in bulkRows"
              :key="row.rowKey"
              :class="{ 'is-sent': Boolean(sentMap[row.sentKey]), 'is-dup': row.isDuplicate }"
            >
              <td data-label="Terkirim">
                <label class="gen-check">
                  <input
                    type="checkbox"
                    :checked="Boolean(sentMap[row.sentKey])"
                    :aria-label="`Tandai sudah dikirim untuk ${row.name}`"
                    @change="toggleSent(row.sentKey, ($event.target as HTMLInputElement).checked)"
                  />
                  <span>Sudah</span>
                </label>
              </td>
              <td data-label="Tamu">
                <div class="gen-row-name">{{ row.name }}</div>
                <div class="gen-row-meta">
                  <span v-if="!row.phone.empty && row.phone.valid" class="gen-badge gen-badge--ok">
                    WA: {{ row.phone.normalized }}
                  </span>
                  <span v-else-if="!row.phone.empty && !row.phone.valid" class="gen-badge gen-badge--err">
                    Nomor tidak valid
                  </span>
                  <span v-if="row.isDuplicate" class="gen-badge gen-badge--warn">Nama kembar</span>
                  <span v-if="row.truncated" class="gen-badge gen-badge--warn">Dipotong 80</span>
                </div>
              </td>
              <td data-label="Tautan">
                <span class="gen-row-link">{{ row.link }}</span>
              </td>
              <td data-label="Aksi">
                <div class="gen-row-actions">
                  <button
                    type="button"
                    class="gen-btn gen-btn--sm gen-btn--secondary"
                    :disabled="!domainCheck.valid"
                    @click="copyBulkItem(`${row.rowKey}-msg`, row.message)"
                  >
                    {{ bulkCopiedKey === `${row.rowKey}-msg` ? 'Tersalin!' : 'Salin Pesan' }}
                  </button>
                  <button
                    type="button"
                    class="gen-btn gen-btn--sm gen-btn--ghost"
                    :disabled="!domainCheck.valid"
                    @click="copyBulkItem(`${row.rowKey}-lnk`, row.link)"
                  >
                    {{ bulkCopiedKey === `${row.rowKey}-lnk` ? 'Tersalin!' : 'Salin Link' }}
                  </button>
                  <a
                    v-if="row.canOpenWa"
                    class="gen-btn gen-btn--sm gen-btn--wa"
                    :href="row.waUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Buka WhatsApp
                  </a>
                  <button v-else type="button" class="gen-btn gen-btn--sm gen-btn--wa" disabled>
                    Nomor Salah
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>

<style scoped>
.gen-page {
  min-height: 100vh;
  max-width: 58rem;
  margin: 0 auto;
  padding: 2rem 1rem 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  color: var(--color-ink);
  font-family: var(--font-body);
}

.gen-header {
  text-align: center;
  padding: 1.5rem 1.25rem;
  border-radius: 1.25rem;
  background: var(--color-maroon);
  color: var(--color-on-dark);
  border: 1.5px solid var(--color-gold-border);
}

.gen-header__eyebrow {
  margin: 0 0 0.35rem;
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-cream-deep);
}

.gen-header__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(1.5rem, 4.5vw, 2.1rem);
  line-height: 1.2;
}

.gen-header__sub {
  margin: 0.55rem auto 0;
  max-width: 38rem;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.9);
}

.gen-card {
  background: var(--color-cream);
  border: 1.5px solid rgba(100, 31, 43, 0.28);
  border-radius: 1.1rem;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 8px 24px rgba(42, 14, 19, 0.08);
}

.gen-card__title {
  margin: 0;
  font-family: var(--font-accent);
  font-size: 1.15rem;
  color: var(--color-maroon-deep);
}

.gen-grid-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 680px) {
  .gen-grid-2 {
    grid-template-columns: 1fr 1fr;
  }
}

.gen-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.gen-fieldset {
  margin: 0;
  padding: 0;
  border: 0;
}

.gen-field__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.gen-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-maroon-deep);
}

.gen-input,
.gen-textarea {
  width: 100%;
  min-height: 44px;
  padding: 0.65rem 0.85rem;
  border-radius: 0.65rem;
  border: 1.5px solid rgba(100, 31, 43, 0.28);
  background: var(--color-bg);
  color: var(--color-ink);
  font-family: inherit;
  font-size: 0.9rem;
  line-height: 1.45;
}

.gen-textarea {
  resize: vertical;
}

.gen-input:focus-visible,
.gen-textarea:focus-visible,
.gen-btn:focus-visible,
.gen-tab:focus-visible,
.gen-link-btn:focus-visible {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 2px;
}

.gen-link-btn {
  min-height: 36px;
  padding: 0.25rem 0.5rem;
  border: 0;
  background: transparent;
  color: var(--color-maroon);
  font-size: 0.8rem;
  font-weight: 500;
  text-decoration: underline;
  cursor: pointer;
}

.gen-seg {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

.gen-seg__item {
  min-height: 44px;
  padding: 0.5rem 0.65rem;
  border-radius: 0.65rem;
  border: 1.5px solid rgba(100, 31, 43, 0.25);
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.gen-seg__item.is-active {
  background: var(--color-maroon);
  border-color: var(--color-maroon);
  color: var(--color-on-dark);
}

.gen-seg__item input {
  accent-color: var(--color-maroon);
}

.gen-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.gen-tab {
  min-height: 44px;
  padding: 0.65rem 1rem;
  border-radius: 0.75rem;
  border: 1.5px solid rgba(100, 31, 43, 0.3);
  background: var(--color-cream-deep);
  color: var(--color-maroon-deep);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.gen-tab.is-active {
  background: var(--color-maroon);
  border-color: var(--color-maroon);
  color: var(--color-on-dark);
}

.gen-alert {
  margin: 0;
  padding: 0.55rem 0.8rem;
  border-radius: 0.55rem;
  font-size: 0.82rem;
  line-height: 1.45;
}

.gen-alert--warn {
  background: #fff4dc;
  border: 1px solid #d49b35;
  color: #5a3d06;
}

.gen-alert--error {
  background: #fde8eb;
  border: 1px solid #b42336;
  color: #7c1322;
}

.gen-hint,
.gen-char-count {
  margin: 0;
  font-size: 0.8rem;
  color: rgba(33, 37, 41, 0.78);
}

.gen-link-preview {
  padding: 0.7rem 0.85rem;
  border-radius: 0.65rem;
  background: var(--color-cream-deep);
  border: 1px solid rgba(100, 31, 43, 0.22);
  font-size: 0.85rem;
  word-break: break-all;
}

.gen-msg-preview {
  margin: 0;
  padding: 0.9rem 1rem;
  border-radius: 0.75rem;
  background: var(--color-bg);
  border: 1px solid rgba(100, 31, 43, 0.22);
  font-family: inherit;
  font-size: 0.875rem;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
}

.gen-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.gen-btn {
  min-height: 44px;
  padding: 0.6rem 1.15rem;
  border-radius: 999px;
  border: 1.5px solid transparent;
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.gen-btn:hover:not(:disabled) {
  opacity: 0.92;
}

.gen-btn:active:not(:disabled) {
  transform: scale(0.98);
}

.gen-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.gen-btn--primary {
  background: var(--gradient-button);
  color: var(--color-on-dark);
}

.gen-btn--secondary {
  background: var(--color-bg);
  border-color: var(--color-maroon);
  color: var(--color-maroon);
}

.gen-btn--ghost {
  background: transparent;
  border-color: rgba(100, 31, 43, 0.3);
  color: var(--color-maroon-deep);
}

.gen-btn--wa {
  background: #1d6b3d;
  color: #ffffff;
}

.gen-btn--sm {
  min-height: 44px;
  padding: 0.45rem 0.85rem;
  font-size: 0.78rem;
}

.gen-bulk-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.gen-bulk-stats {
  margin: 0;
  font-size: 0.9rem;
}

.gen-bulk-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.gen-empty {
  margin: 0;
  padding: 1rem;
  text-align: center;
  border-radius: 0.75rem;
  background: var(--color-cream-deep);
  font-size: 0.85rem;
}

.gen-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.gen-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}

.gen-table th,
.gen-table td {
  padding: 0.7rem 0.65rem;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid rgba(100, 31, 43, 0.16);
}

.gen-table th {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-maroon-deep);
}

.gen-table tr.is-sent {
  background: rgba(29, 107, 61, 0.06);
}

.gen-table tr.is-dup {
  background: rgba(212, 155, 53, 0.08);
}

.gen-check {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  cursor: pointer;
}

.gen-check input {
  width: 1.1rem;
  height: 1.1rem;
  accent-color: var(--color-maroon);
}

.gen-row-name {
  font-weight: 600;
  overflow-wrap: anywhere;
}

.gen-row-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.3rem;
}

.gen-badge {
  display: inline-block;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 500;
}

.gen-badge--ok {
  background: #e4f4ea;
  color: #16532f;
}

.gen-badge--err {
  background: #fde8eb;
  color: #7c1322;
}

.gen-badge--warn {
  background: #fff4dc;
  color: #6b4908;
}

.gen-row-link {
  display: block;
  max-width: 18rem;
  font-size: 0.78rem;
  word-break: break-all;
  color: rgba(33, 37, 41, 0.85);
}

.gen-row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

@media (max-width: 700px) {
  .gen-table thead {
    display: none;
  }

  .gen-table,
  .gen-table tbody,
  .gen-table tr,
  .gen-table td {
    display: block;
    width: 100%;
  }

  .gen-table tr {
    margin-bottom: 0.85rem;
    padding: 0.75rem;
    border-radius: 0.85rem;
    border: 1px solid rgba(100, 31, 43, 0.22);
    background: var(--color-bg);
  }

  .gen-table td {
    padding: 0.3rem 0;
    border-bottom: 0;
  }

  .gen-row-link {
    max-width: none;
  }
}
</style>
