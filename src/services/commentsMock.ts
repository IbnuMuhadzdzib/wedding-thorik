import {
  COMMENTS_PAGE_SIZE,
  MAX_COMMENT_AUTHOR_LENGTH,
  MAX_COMMENT_MESSAGE_LENGTH,
  type AttendanceStatus,
  type CommentItem,
  type CommentsAdapter,
  type ListCommentsParams,
  type ListCommentsResult,
  type SubmitCommentPayload,
  type SubmitCommentResult,
} from './commentsAdapter'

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
 * DEV-only in-memory mock adapter. Excluded from production bundles.
 */
export function createMemoryCommentsAdapter(initial: CommentItem[] = SEED_COMMENTS): CommentsAdapter {
  const store: CommentItem[] = initial.map((item) => ({ ...item }))

  return {
    isMock: true,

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
