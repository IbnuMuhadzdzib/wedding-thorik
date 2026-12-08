export type AttendanceStatus = 'present' | 'notsure' | 'notpresent'

export const MAX_COMMENT_AUTHOR_LENGTH = 80
export const MAX_COMMENT_MESSAGE_LENGTH = 500
export const COMMENTS_PAGE_SIZE = 10

export interface CommentItem {
  id: string
  author: string
  attendance: AttendanceStatus
  message: string
  createdAtISO: string
}

export interface ListCommentsParams {
  page: number
  pageSize?: number
}

export interface ListCommentsResult {
  items: CommentItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface SubmitCommentPayload {
  author: string
  attendance: AttendanceStatus
  message: string
  /** Anti-bot honeypot field; must remain empty. */
  honeypot?: string
  /** Timestamp (ms) when the form was displayed to the user. */
  ts?: number
  /** Random client-generated ID for duplicate-submission protection. */
  clientId?: string
}

export interface SubmitCommentResult {
  ok: boolean
  item?: CommentItem
  error?: string
}

export interface CommentsAdapter {
  list(params: ListCommentsParams): Promise<ListCommentsResult>
  submit(payload: SubmitCommentPayload): Promise<SubmitCommentResult>
}

const VALID_ATTENDANCE: ReadonlySet<AttendanceStatus> = new Set([
  'present',
  'notsure',
  'notpresent',
])

const SEED_COMMENTS: CommentItem[] = [
  {
    id: 'seed-12',
    author: 'Ahmad Fauzi & Keluarga',
    attendance: 'present',
    message: 'Selamat menempuh hidup baru untuk kedua mempelai. Semoga menjadi keluarga sakinah, mawaddah, warahmah.',
    createdAtISO: '2026-12-07T09:15:00+07:00',
  },
  {
    id: 'seed-11',
    author: 'Dewi Kartika',
    attendance: 'present',
    message: 'Barakallahu lakuma wa baraka alaikuma! InsyaAllah hadir di acara nanti.',
    createdAtISO: '2026-12-06T19:40:00+07:00',
  },
  {
    id: 'seed-10',
    author: 'Budi Santoso',
    attendance: 'notsure',
    message: 'Doa terbaik untuk kedua mempelai. Semoga acaranya lancar dan penuh berkah.',
    createdAtISO: '2026-12-06T14:20:00+07:00',
  },
  {
    id: 'seed-9',
    author: 'Siti Aminah',
    attendance: 'present',
    message: 'Selamat berbahagia kedua mempelai! Sampai jumpa di hari bahagia kalian.',
    createdAtISO: '2026-12-05T16:05:00+07:00',
  },
  {
    id: 'seed-8',
    author: 'Rizky Maulana',
    attendance: 'notpresent',
    message: 'Mohon maaf belum bisa hadir karena tugas luar kota. Semoga langgeng hingga akhir hayat.',
    createdAtISO: '2026-12-05T10:30:00+07:00',
  },
  {
    id: 'seed-7',
    author: 'Putri Lestari',
    attendance: 'present',
    message: 'MasyaAllah, akhirnya tiba di hari yang dinanti. Selamat menempuh babak baru!',
    createdAtISO: '2026-12-04T20:10:00+07:00',
  },
  {
    id: 'seed-6',
    author: 'Hendri Kurniawan',
    attendance: 'present',
    message: 'Selamat menempuh hidup baru! Semoga selalu diberi kebahagiaan dan keberkahan dalam rumah tangga.',
    createdAtISO: '2026-12-04T11:50:00+07:00',
  },
  {
    id: 'seed-5',
    author: 'Nurul Hidayah',
    attendance: 'notsure',
    message: 'Semoga Allah senantiasa menjaga dan memberkahi pernikahan kalian berdua.',
    createdAtISO: '2026-12-03T17:25:00+07:00',
  },
  {
    id: 'seed-4',
    author: 'Fajar Nugroho',
    attendance: 'present',
    message: 'Selamat menempuh hidup baru! Semoga selalu saling menguatkan dalam kebaikan.',
    createdAtISO: '2026-12-03T08:45:00+07:00',
  },
  {
    id: 'seed-3',
    author: 'Maya Sari',
    attendance: 'present',
    message: 'Turut berbahagia untuk kedua mempelai. Semoga acaranya berjalan lancar.',
    createdAtISO: '2026-12-02T15:12:00+07:00',
  },
  {
    id: 'seed-2',
    author: 'Deni Pratama',
    attendance: 'notpresent',
    message: 'Selamat menikah, doa terbaik dari jauh untuk keluarga baru kalian.',
    createdAtISO: '2026-12-01T13:00:00+07:00',
  },
  {
    id: 'seed-1',
    author: 'Intan Permata',
    attendance: 'present',
    message: 'Semoga menjadi pasangan sehidup sesurga, penuh cinta dan rahmat Allah.',
    createdAtISO: '2026-12-01T09:00:00+07:00',
  },
]

function codePointLength(str: string): number {
  return Array.from(str).length
}

/**
 * In-memory mock adapter matching the future Phase 9 Sheets adapter interface.
 */
export function createMemoryCommentsAdapter(initial: CommentItem[] = SEED_COMMENTS): CommentsAdapter {
  const store: CommentItem[] = initial.map((item) => ({ ...item }))

  return {
    async list({ page, pageSize = COMMENTS_PAGE_SIZE }: ListCommentsParams): Promise<ListCommentsResult> {
      const safeSize = Math.max(1, pageSize)
      const total = store.length
      const totalPages = Math.max(1, Math.ceil(total / safeSize))
      const safePage = Math.min(Math.max(1, page), totalPages)
      const start = (safePage - 1) * safeSize
      return {
        items: store.slice(start, start + safeSize).map((item) => ({ ...item })),
        total,
        page: safePage,
        pageSize: safeSize,
        totalPages,
      }
    },

    async submit(payload: SubmitCommentPayload): Promise<SubmitCommentResult> {
      if (payload.honeypot && payload.honeypot.trim().length > 0) {
        return { ok: false, error: 'Permintaan tidak dapat diproses.' }
      }

      const author = payload.author.replace(/\s+/g, ' ').trim()
      const message = payload.message.trim()

      if (!author) {
        return { ok: false, error: 'Nama tidak boleh kosong.' }
      }
      if (codePointLength(author) > MAX_COMMENT_AUTHOR_LENGTH) {
        return { ok: false, error: `Nama maksimal ${MAX_COMMENT_AUTHOR_LENGTH} karakter.` }
      }
      if (!VALID_ATTENDANCE.has(payload.attendance)) {
        return { ok: false, error: 'Pilih status kehadiran terlebih dahulu.' }
      }
      if (!message) {
        return { ok: false, error: 'Ucapan tidak boleh kosong.' }
      }
      if (codePointLength(message) > MAX_COMMENT_MESSAGE_LENGTH) {
        return { ok: false, error: `Ucapan maksimal ${MAX_COMMENT_MESSAGE_LENGTH} karakter.` }
      }

      const item: CommentItem = {
        id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        author,
        attendance: payload.attendance,
        message,
        createdAtISO: new Date().toISOString(),
      }

      store.unshift(item)
      return { ok: true, item: { ...item } }
    },
  }
}

interface ApiCommentResponseItem {
  id: string
  createdAt: string
  name: string
  attendance: AttendanceStatus
  message: string
}

function mapApiItem(raw: ApiCommentResponseItem): CommentItem {
  return {
    id: raw.id,
    author: raw.name,
    attendance: VALID_ATTENDANCE.has(raw.attendance) ? raw.attendance : 'present',
    message: raw.message ?? '',
    createdAtISO: raw.createdAt,
  }
}

/**
 * Production adapter backed by /api/comments (Google Sheets serverless function).
 */
export function createApiCommentsAdapter(): CommentsAdapter {
  return {
    async list({ page, pageSize = COMMENTS_PAGE_SIZE }: ListCommentsParams): Promise<ListCommentsResult> {
      const qs = new URLSearchParams({
        page: String(Math.max(1, page)),
        pageSize: String(Math.max(1, pageSize)),
      })

      let response: Response
      try {
        response = await fetch(`/api/comments?${qs.toString()}`, {
          method: 'GET',
          cache: 'no-store',
          headers: { Accept: 'application/json' },
        })
      } catch {
        throw new Error('Tidak dapat terhubung ke server ucapan. Periksa koneksi Anda.')
      }

      let data: Record<string, unknown> | null = null
      try {
        data = (await response.json()) as Record<string, unknown>
      } catch {
        data = null
      }

      if (!response.ok) {
        const msg =
          data && typeof data.error === 'string'
            ? data.error
            : 'Gagal memuat daftar ucapan. Silakan coba lagi.'
        throw new Error(msg)
      }

      const rawItems = Array.isArray(data?.items) ? (data.items as ApiCommentResponseItem[]) : []
      const total = typeof data?.total === 'number' ? data.total : rawItems.length
      const resPageSize = typeof data?.pageSize === 'number' ? data.pageSize : pageSize
      const totalPages = Math.max(1, Math.ceil(total / Math.max(1, resPageSize)))
      const resPage = typeof data?.page === 'number' ? data.page : page

      return {
        items: rawItems.map(mapApiItem),
        total,
        page: resPage,
        pageSize: resPageSize,
        totalPages,
      }
    },

    async submit(payload: SubmitCommentPayload): Promise<SubmitCommentResult> {
      let response: Response
      try {
        response = await fetch('/api/comments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: payload.author,
            attendance: payload.attendance,
            message: payload.message,
            hp: payload.honeypot ?? '',
            ts: payload.ts ?? Date.now(),
            clientId: payload.clientId ?? '',
          }),
        })
      } catch {
        return {
          ok: false,
          error: 'Koneksi bermasalah. Periksa jaringan Anda lalu coba lagi.',
        }
      }

      let data: Record<string, unknown> | null = null
      try {
        data = (await response.json()) as Record<string, unknown>
      } catch {
        data = null
      }

      if (!response.ok) {
        const msg =
          data && typeof data.error === 'string'
            ? data.error
            : 'Gagal mengirim ucapan. Silakan coba lagi.'
        return { ok: false, error: msg }
      }

      const rawItem = data?.item as ApiCommentResponseItem | undefined
      return {
        ok: true,
        item: rawItem ? mapApiItem(rawItem) : undefined,
      }
    },
  }
}

/**
 * Selects the comments adapter based on VITE_COMMENTS_ADAPTER (`api` | `mock`).
 * Defaults to `mock` in DEV when unset, and `api` in production.
 */
export function createCommentsAdapter(): CommentsAdapter {
  const mode = (import.meta.env.VITE_COMMENTS_ADAPTER as string | undefined)?.trim().toLowerCase()
  if (mode === 'api') return createApiCommentsAdapter()
  if (mode === 'mock') return createMemoryCommentsAdapter()
  return import.meta.env.DEV ? createMemoryCommentsAdapter() : createApiCommentsAdapter()
}
