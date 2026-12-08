<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import BotanicalCrest from '../components/BotanicalCrest.vue'
import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'
import {
  COMMENTS_PAGE_SIZE,
  MAX_COMMENT_AUTHOR_LENGTH,
  MAX_COMMENT_MESSAGE_LENGTH,
  createCommentsAdapter,
  type AttendanceStatus,
  type CommentItem,
  type CommentsAdapter,
} from '../services/commentsAdapter'
import { formatCommentDateID } from '../utils/datetime'
import { getGuestInputValue } from '../utils/guest'

const SUBMITTED_HINT_KEY = 'wedding_rsvp_submitted'

function generateClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `cid-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

const props = defineProps<{
  adapter?: CommentsAdapter
}>()

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)

const activeAdapter = props.adapter ?? createCommentsAdapter()
const mockBadgeText = import.meta.env.DEV && activeAdapter.isMock ? 'DATA TIRUAN (mock)' : ''

const author = ref(getGuestInputValue(window.location.search))
const attendance = ref<AttendanceStatus>('present')
const message = ref('')
const honeypot = ref('')
const formShownAt = ref(Date.now())
const clientId = ref(generateClientId())

const isSubmitting = ref(false)
const isLoadingList = ref(true)
const listError = ref<string | null>(null)
const hasSubmittedBefore = ref(false)
const feedback = ref<{ type: 'ok' | 'err'; text: string } | null>(null)

const items = ref<CommentItem[]>([])
const total = ref(0)
const page = ref(1)
const totalPages = ref(1)

const messageLength = computed(() => Array.from(message.value).length)

const attendanceOptions: { value: AttendanceStatus; label: string }[] = [
  { value: 'present', label: 'Hadir' },
  { value: 'notsure', label: 'Masih Ragu' },
  { value: 'notpresent', label: 'Tidak Hadir' },
]

function attendanceLabel(status: AttendanceStatus): string {
  return attendanceOptions.find((o) => o.value === status)?.label ?? 'Hadir'
}

async function loadPage(targetPage: number): Promise<void> {
  isLoadingList.value = true
  listError.value = null
  try {
    const res = await activeAdapter.list({ page: targetPage, pageSize: COMMENTS_PAGE_SIZE })
    items.value = res.items
    total.value = res.total
    page.value = res.page
    totalPages.value = res.totalPages
  } catch (err) {
    listError.value =
      err instanceof Error && err.message
        ? err.message
        : 'Gagal memuat daftar ucapan. Silakan coba lagi.'
  } finally {
    isLoadingList.value = false
  }
}

async function handleSubmit(): Promise<void> {
  if (isSubmitting.value) return
  feedback.value = null
  isSubmitting.value = true

  const snapshot = {
    items: items.value.slice(),
    total: total.value,
    page: page.value,
    totalPages: totalPages.value,
  }

  const trimmedAuthor = author.value.trim()
  const trimmedMessage = message.value.trim()
  const isHoneypotFilled = honeypot.value.trim().length > 0
  const optimisticId = `optimistic-${Date.now()}`

  if (!isHoneypotFilled && trimmedAuthor) {
    const optimisticItem: CommentItem = {
      id: optimisticId,
      author: trimmedAuthor,
      attendance: attendance.value,
      message: trimmedMessage,
      createdAtISO: new Date().toISOString(),
    }
    items.value = [optimisticItem, ...items.value].slice(0, COMMENTS_PAGE_SIZE)
    total.value += 1
    page.value = 1
    totalPages.value = Math.max(1, Math.ceil(total.value / COMMENTS_PAGE_SIZE))
  }

  try {
    const res = await activeAdapter.submit({
      author: author.value,
      attendance: attendance.value,
      message: message.value,
      honeypot: honeypot.value,
      ts: formShownAt.value,
      clientId: clientId.value,
    })

    if (!res.ok) {
      items.value = snapshot.items
      total.value = snapshot.total
      page.value = snapshot.page
      totalPages.value = snapshot.totalPages
      feedback.value = { type: 'err', text: res.error ?? 'Gagal mengirim ucapan.' }
      return
    }

    if (res.item) {
      const idx = items.value.findIndex((c) => c.id === optimisticId)
      if (idx !== -1) {
        items.value[idx] = res.item
      } else {
        items.value = [res.item, ...items.value].slice(0, COMMENTS_PAGE_SIZE)
      }
    }

    message.value = ''
    clientId.value = generateClientId()
    formShownAt.value = Date.now()
    hasSubmittedBefore.value = true
    try {
      localStorage.setItem(SUBMITTED_HINT_KEY, '1')
    } catch {
      // Ignore storage errors (private browsing / restricted storage)
    }
    feedback.value = { type: 'ok', text: 'Terima kasih! Ucapan dan doa Anda telah tercatat.' }
  } catch {
    items.value = snapshot.items
    total.value = snapshot.total
    page.value = snapshot.page
    totalPages.value = snapshot.totalPages
    feedback.value = { type: 'err', text: 'Gagal mengirim ucapan. Silakan coba lagi.' }
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  formShownAt.value = Date.now()
  try {
    hasSubmittedBefore.value = localStorage.getItem(SUBMITTED_HINT_KEY) === '1'
  } catch {
    // Ignore storage errors
  }
  loadPage(1)
})
</script>

<template>
  <section ref="sectionRef" class="rsvp" aria-labelledby="rsvp-heading">
    <div class="rsvp__inner">
      <div data-reveal="scale" data-reveal-stagger="0">
        <BotanicalCrest variant="crest" />
      </div>

      <h2 id="rsvp-heading" class="rsvp__title" data-reveal="down" data-reveal-stagger="1">
        {{ invitation.rsvpTitle }}
      </h2>
      <p class="rsvp__subtitle" data-reveal="up" data-reveal-stagger="2">
        {{ invitation.rsvpSubtitle }}
      </p>

      <p v-if="mockBadgeText" class="rsvp__mock-badge" role="note">
        {{ mockBadgeText }}
      </p>

      <div class="rsvp__count" data-reveal="scale" data-reveal-stagger="2">
        <span class="rsvp__count-num">{{ total }}</span>
        <span>Ucapan</span>
      </div>

      <form class="rsvp__form" data-reveal="up" data-reveal-stagger="3" @submit.prevent="handleSubmit">
        <div class="rsvp__field">
          <label class="rsvp__label" for="rsvp-author">Nama Anda</label>
          <input
            id="rsvp-author"
            v-model="author"
            class="rsvp__input"
            type="text"
            name="author"
            :maxlength="MAX_COMMENT_AUTHOR_LENGTH"
            placeholder="Nama Lengkap"
            required
          />
        </div>

        <div class="rsvp__field">
          <span id="rsvp-attendance-label" class="rsvp__label">Konfirmasi Kehadiran</span>
          <div class="rsvp__attendance" role="group" aria-labelledby="rsvp-attendance-label">
            <button
              v-for="opt in attendanceOptions"
              :key="opt.value"
              class="rsvp__att-btn"
              :class="{ 'is-selected': attendance === opt.value }"
              type="button"
              :aria-pressed="attendance === opt.value"
              @click="attendance = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="rsvp__field">
          <div class="rsvp__label-row">
            <label class="rsvp__label" for="rsvp-message">Tulis Ucapan</label>
            <span class="rsvp__counter" :class="{ 'is-limit': messageLength >= MAX_COMMENT_MESSAGE_LENGTH }">
              {{ messageLength }}/{{ MAX_COMMENT_MESSAGE_LENGTH }}
            </span>
          </div>
          <textarea
            id="rsvp-message"
            v-model="message"
            class="rsvp__textarea"
            name="message"
            rows="4"
            :maxlength="MAX_COMMENT_MESSAGE_LENGTH"
            placeholder="Tulis Ucapan &amp; Doa Terbaikmu"
            required
          ></textarea>
        </div>

        <!-- Honeypot anti-bot field (offscreen, not display:none) -->
        <div class="rsvp__hp" aria-hidden="true">
          <label for="rsvp-website">Website</label>
          <input
            id="rsvp-website"
            v-model="honeypot"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
          />
        </div>

        <p
          v-if="feedback"
          class="rsvp__feedback"
          :class="feedback.type === 'ok' ? 'rsvp__feedback--ok' : 'rsvp__feedback--err'"
          role="status"
          aria-live="polite"
        >
          {{ feedback.text }}
        </p>

        <button class="rsvp__submit" type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Mengirim...' : 'Kirim' }}
        </button>

        <p v-if="hasSubmittedBefore && !feedback" class="rsvp__hint">
          Anda sudah pernah mengirim ucapan. Anda tetap dapat mengirim ucapan lagi jika diperlukan.
        </p>
      </form>

      <div class="rsvp__list-wrap" data-reveal="up" data-reveal-stagger="4">
        <p v-if="isLoadingList && items.length === 0" class="rsvp__status" role="status">
          Memuat ucapan...
        </p>

        <div v-else-if="listError && items.length === 0" class="rsvp__list-error" role="alert">
          <p class="rsvp__list-error-text">{{ listError }}</p>
          <button class="rsvp__retry-btn" type="button" @click="loadPage(page)">
            Coba Lagi
          </button>
        </div>

        <ul v-else-if="items.length > 0" class="rsvp__list" aria-label="Daftar ucapan tamu">
          <li v-for="item in items" :key="item.id" class="rsvp__item">
            <div class="rsvp__item-head">
              <strong class="rsvp__item-author">{{ item.author }}</strong>
              <span class="rsvp__badge" :class="`rsvp__badge--${item.attendance}`">
                {{ attendanceLabel(item.attendance) }}
              </span>
            </div>
            <p class="rsvp__item-msg">{{ item.message }}</p>
            <time class="rsvp__item-date" :datetime="item.createdAtISO">
              {{ formatCommentDateID(item.createdAtISO) }}
            </time>
          </li>
        </ul>

        <p v-else class="rsvp__empty">Belum ada ucapan. Jadilah yang pertama mendoakan!</p>

        <nav v-if="totalPages > 1" class="rsvp__pagination" aria-label="Navigasi halaman ucapan">
          <button
            class="rsvp__page-btn"
            type="button"
            aria-label="Halaman sebelumnya"
            :disabled="page <= 1"
            @click="loadPage(page - 1)"
          >
            &lsaquo;
          </button>

          <button
            v-for="p in totalPages"
            :key="p"
            class="rsvp__page-btn"
            :class="{ 'is-current': p === page }"
            type="button"
            :aria-label="`Halaman ${p}`"
            :aria-current="p === page ? 'page' : undefined"
            @click="loadPage(p)"
          >
            {{ p }}
          </button>

          <button
            class="rsvp__page-btn"
            type="button"
            aria-label="Halaman berikutnya"
            :disabled="page >= totalPages"
            @click="loadPage(page + 1)"
          >
            &rsaquo;
          </button>
        </nav>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rsvp {
  width: 100%;
  padding: 3.5rem 1.25rem 4rem;
  background: var(--color-maroon);
  color: var(--color-on-dark);
}

.rsvp__inner {
  max-width: 22.5rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.rsvp__title {
  margin: 0;
  font-family: var(--font-display);
  font-weight: 500;
  font-size: clamp(2rem, 8.5cqw, 2.5rem);
  color: var(--color-on-dark);
  text-align: center;
}

.rsvp__subtitle {
  margin: -0.35rem 0 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.92);
  text-align: center;
}

.rsvp__mock-badge {
  margin: 0;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: rgba(254, 243, 199, 0.16);
  border: 1px solid rgba(254, 243, 199, 0.45);
  color: #fef3c7;
  font-family: var(--font-body);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.rsvp__count {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0.35rem 0 0.5rem;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
}

.rsvp__count-num {
  padding: 0.25rem 0.8rem;
  border-radius: 999px;
  background: var(--color-cream);
  color: var(--color-maroon);
  font-variant-numeric: tabular-nums;
}

.rsvp__form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.rsvp__field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.rsvp__label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem;
}

.rsvp__label {
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--color-on-dark);
}

.rsvp__counter {
  font-family: var(--font-body);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.88);
}

.rsvp__counter.is-limit {
  color: #fde68a;
  font-weight: 600;
}

.rsvp__input,
.rsvp__textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1.5px solid rgba(255, 255, 255, 0.35);
  border-radius: 0.9rem;
  background: var(--color-cream);
  color: var(--color-ink);
  font-family: var(--font-body);
  font-size: 0.9375rem;
}

.rsvp__input {
  border-radius: 999px;
}

.rsvp__textarea {
  resize: vertical;
  min-height: 6.25rem;
}

.rsvp__input::placeholder,
.rsvp__textarea::placeholder {
  color: #5a6066;
}

.rsvp__input:focus-visible,
.rsvp__textarea:focus-visible {
  outline: 2.5px solid var(--color-on-dark);
  outline-offset: 2px;
}

.rsvp__attendance {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}

.rsvp__att-btn {
  padding: 0.65rem 0.75rem;
  border-radius: 999px;
  border: 1.5px solid rgba(255, 255, 255, 0.6);
  background: transparent;
  color: var(--color-on-dark);
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: transform 0.18s ease, opacity 0.18s ease, background-color 0.18s ease;
}

.rsvp__att-btn:first-child {
  grid-column: 1 / -1;
}

.rsvp__att-btn.is-selected {
  background: var(--color-cream);
  border-color: var(--color-cream);
  color: var(--color-maroon);
  font-weight: 600;
}

.rsvp__att-btn:active {
  transform: scale(0.98);
}

.rsvp__att-btn:focus-visible {
  outline: 2.5px solid var(--color-on-dark);
  outline-offset: 2px;
}

.rsvp__hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.rsvp__feedback {
  margin: 0;
  padding: 0.6rem 0.9rem;
  border-radius: 0.65rem;
  font-size: 0.8125rem;
  line-height: 1.45;
}

.rsvp__feedback--ok {
  background: #e6f4ea;
  color: #135e29;
}

.rsvp__feedback--err {
  background: #fde8e8;
  color: #8b1a2b;
}

.rsvp__submit {
  width: 100%;
  padding: 0.85rem 1.25rem;
  border: 0;
  border-radius: 999px;
  background: var(--color-cream);
  color: var(--color-maroon);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(24, 6, 10, 0.25);
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.rsvp__submit:hover {
  opacity: 0.94;
}

.rsvp__submit:active {
  transform: scale(0.98);
}

.rsvp__submit:disabled {
  opacity: 0.6;
  cursor: default;
}

.rsvp__submit:focus-visible {
  outline: 2.5px solid var(--color-on-dark);
  outline-offset: 3px;
}

.rsvp__list-wrap {
  width: 100%;
  margin-top: 1.25rem;
}

.rsvp__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.rsvp__item {
  padding: 1rem;
  border-radius: 0.85rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.rsvp__item-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.rsvp__item-author {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--color-on-dark);
  overflow-wrap: anywhere;
}

.rsvp__badge {
  flex-shrink: 0;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.72rem;
}

.rsvp__badge--present {
  background: #e6f4ea;
  color: #135e29;
}

.rsvp__badge--notsure {
  background: #fef3c7;
  color: #7c4a03;
}

.rsvp__badge--notpresent {
  background: #fde8e8;
  color: #8b1a2b;
}

.rsvp__item-msg {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.95);
  overflow-wrap: anywhere;
}

.rsvp__item-date {
  font-family: var(--font-body);
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
}

.rsvp__empty,
.rsvp__status {
  text-align: center;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.88);
}

.rsvp__hint {
  margin: -0.25rem 0 0;
  text-align: center;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.84);
}

.rsvp__list-error {
  padding: 1rem;
  border-radius: 0.85rem;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.rsvp__list-error-text {
  margin: 0;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.92);
}

.rsvp__retry-btn {
  padding: 0.45rem 1rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background: transparent;
  color: var(--color-on-dark);
  font-family: var(--font-body);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
}

.rsvp__pagination {
  margin-top: 1.35rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.rsvp__page-btn {
  min-width: 2.35rem;
  height: 2.35rem;
  padding: 0 0.5rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  background: rgba(255, 255, 255, 0.12);
  color: var(--color-on-dark);
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.rsvp__page-btn.is-current {
  background: var(--color-cream);
  border-color: var(--color-cream);
  color: var(--color-maroon);
}

.rsvp__page-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.rsvp__page-btn:focus-visible {
  outline: 2.5px solid var(--color-on-dark);
  outline-offset: 2px;
}
</style>
