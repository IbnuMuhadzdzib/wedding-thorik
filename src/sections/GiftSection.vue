<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import { useReveal } from '../composables/useReveal'
import { invitation } from '../data/invitation'
import { copyToClipboard } from '../utils/clipboard'

const sectionRef = ref<HTMLElement | null>(null)
useReveal(sectionRef)

const copiedKey = ref<string | null>(null)
const showShipping = ref(false)
let copyTimer: number | null = null

const hasShipping = Boolean(
  invitation.giftShipping?.enabled && invitation.giftShipping.address.trim(),
)

async function handleCopyAccount(key: string, accountNumber: string): Promise<void> {
  const digitsOnly = accountNumber.replace(/\D/g, '')
  await handleCopy(key, digitsOnly || accountNumber)
}

async function handleCopy(key: string, value: string): Promise<void> {
  const ok = await copyToClipboard(value)
  if (!ok) return
  copiedKey.value = key
  if (copyTimer !== null) window.clearTimeout(copyTimer)
  copyTimer = window.setTimeout(() => {
    copiedKey.value = null
    copyTimer = null
  }, 2000)
}

function toggleShipping(): void {
  showShipping.value = !showShipping.value
}

onBeforeUnmount(() => {
  if (copyTimer !== null) window.clearTimeout(copyTimer)
})
</script>

<template>
  <section ref="sectionRef" class="card-section" aria-labelledby="gift-heading">
    <div class="maroon-card" data-reveal="up">
      <h2 id="gift-heading" class="maroon-card__title" data-reveal="down" data-reveal-stagger="0">
        {{ invitation.giftTitle }}
      </h2>

      <p class="maroon-card__text" data-reveal="up" data-reveal-stagger="1">
        {{ invitation.giftIntro }}
      </p>

      <div class="gift-list">
        <div
          v-for="(gift, idx) in invitation.gifts"
          :key="`${gift.provider}-${idx}`"
          class="gift-item"
          data-reveal="up"
          :data-reveal-stagger="idx + 1"
        >
          <div class="gift-item__head">
            <span class="gift-item__provider">{{ gift.provider }}</span>
            <span class="gift-item__badge">{{ gift.type === 'bank' ? 'Transfer Bank' : 'E-Wallet' }}</span>
          </div>

          <p class="gift-item__number">{{ gift.accountNumber }}</p>
          <p class="gift-item__holder">a.n. {{ gift.accountName }}</p>

          <button
            class="gift-item__copy"
            type="button"
            :aria-label="`Salin nomor ${gift.provider} atas nama ${gift.accountName}`"
            @click="handleCopyAccount(`acct-${idx}`, gift.accountNumber)"
          >
            <svg v-if="copiedKey === `acct-${idx}`" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 13l4 4L19 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.9" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="1.9" />
            </svg>
            {{ copiedKey === `acct-${idx}` ? 'Tersalin' : 'Salin Nomor' }}
          </button>
        </div>
      </div>

      <button
        v-if="hasShipping"
        class="gift-shipping-toggle"
        type="button"
        :aria-expanded="showShipping"
        aria-controls="gift-shipping-panel"
        data-reveal="scale"
        data-reveal-stagger="3"
        @click="toggleShipping"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20 12v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
          <rect x="2" y="7" width="20" height="5" rx="1" stroke="currentColor" stroke-width="1.9" />
          <path d="M12 21V7M12 7H8.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h3.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        {{ showShipping ? 'Tutup Alamat Kado' : 'Kirim Kado' }}
      </button>

      <Transition name="gift-fade">
        <div
          v-if="hasShipping && showShipping && invitation.giftShipping"
          id="gift-shipping-panel"
          class="gift-shipping"
        >
          <h3 class="gift-shipping__title">{{ invitation.giftShipping.title }}</h3>
          <p class="gift-shipping__recipient">
            {{ invitation.giftShipping.recipient }} · {{ invitation.giftShipping.phone }}
          </p>
          <p class="gift-shipping__address">{{ invitation.giftShipping.address }}</p>
          <p v-if="invitation.giftShipping.note" class="gift-shipping__note">
            {{ invitation.giftShipping.note }}
          </p>
          <button
            class="gift-item__copy"
            type="button"
            @click="handleCopy('shipping', `${invitation.giftShipping.recipient} (${invitation.giftShipping.phone}) - ${invitation.giftShipping.address}`)"
          >
            {{ copiedKey === 'shipping' ? 'Alamat Tersalin' : 'Salin Alamat' }}
          </button>
        </div>
      </Transition>

      <span class="sr-only" aria-live="polite">
        {{ copiedKey ? 'Berhasil disalin ke papan klip.' : '' }}
      </span>
    </div>
  </section>
</template>

<style scoped>
.card-section {
  width: 100%;
  padding: 1.25rem 1.25rem;
}

.maroon-card {
  max-width: 22.5rem;
  margin: 0 auto;
  padding: 2.25rem 1.35rem;
  border-radius: 1rem;
  background: rgba(100, 31, 43, 0.94);
  border: 1px solid rgba(242, 233, 219, 0.55);
  box-shadow:
    inset 0 0 0 4px rgba(100, 31, 43, 0.9),
    inset 0 0 0 5px rgba(242, 233, 219, 0.35),
    0 12px 28px rgba(34, 8, 13, 0.25);
  color: var(--color-on-dark);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.15rem;
}

.maroon-card__title {
  margin: 0;
  font-family: var(--font-accent);
  font-weight: 400;
  font-size: clamp(1.7rem, 7cqw, 2.05rem);
  letter-spacing: 0.08em;
  color: var(--color-on-dark);
}

.maroon-card__text {
  margin: 0;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.92);
}

.gift-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.gift-item {
  width: 100%;
  padding: 1rem 1rem 1.05rem;
  border-radius: 0.75rem;
  background: var(--color-cream);
  color: var(--color-ink);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  box-shadow: 0 4px 12px rgba(24, 6, 10, 0.2);
}

.gift-item__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.gift-item__provider {
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--color-maroon);
}

.gift-item__badge {
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--color-cream-deep);
  border: 1px solid rgba(100, 31, 43, 0.25);
  font-size: 0.6875rem;
  font-weight: 600;
  color: var(--color-maroon-deep);
}

.gift-item__number {
  margin: 0.2rem 0 0;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 1.125rem;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.gift-item__holder {
  margin: 0 0 0.45rem;
  font-family: var(--font-body);
  font-size: 0.8125rem;
  color: var(--color-ink);
  overflow-wrap: anywhere;
}

.gift-item__copy {
  align-self: flex-start;
  padding: 0.45rem 0.9rem;
  border-radius: 999px;
  border: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.78rem;
  color: var(--color-on-dark);
  background: var(--gradient-button);
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.gift-item__copy:hover {
  opacity: 0.92;
}

.gift-item__copy:active {
  transform: scale(0.97);
}

.gift-item__copy:focus-visible {
  outline: 2.5px solid var(--color-maroon);
  outline-offset: 2px;
}

.gift-shipping-toggle {
  padding: 0.65rem 1.4rem;
  border-radius: 999px;
  border: 1.5px solid rgba(255, 255, 255, 0.75);
  background: rgba(255, 255, 255, 0.12);
  color: var(--color-on-dark);
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-family: var(--font-body);
  font-weight: 500;
  font-size: 0.8125rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.gift-shipping-toggle:hover {
  opacity: 0.9;
}

.gift-shipping-toggle:active {
  transform: scale(0.97);
}

.gift-shipping-toggle:focus-visible {
  outline: 2.5px solid var(--color-on-dark);
  outline-offset: 3px;
}

.gift-shipping {
  width: 100%;
  padding: 1rem;
  border-radius: 0.75rem;
  background: var(--color-cream);
  color: var(--color-ink);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.gift-shipping__title {
  margin: 0;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--color-maroon);
}

.gift-shipping__recipient {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.gift-shipping__address {
  margin: 0;
  font-size: 0.8125rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.gift-shipping__note {
  margin: 0.15rem 0 0.4rem;
  font-size: 0.75rem;
  color: var(--color-maroon-deep);
}

.gift-fade-enter-active,
.gift-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.gift-fade-enter-from,
.gift-fade-leave-to {
  opacity: 0;
  transform: translate3d(0, -8px, 0);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
