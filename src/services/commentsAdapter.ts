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
  readonly isMock?: boolean
  list(params: ListCommentsParams): Promise<ListCommentsResult>
  submit(payload: SubmitCommentPayload): Promise<SubmitCommentResult>
}

const VALID_ATTENDANCE: ReadonlySet<AttendanceStatus> = new Set([
  'present',
  'notsure',
  'notpresent',
])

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
    isMock: false,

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
 * Mock adapter is only available in DEV and is tree-shaken out of production builds.
 */
export function createCommentsAdapter(): CommentsAdapter {
  const mode = (import.meta.env.VITE_COMMENTS_ADAPTER as string | undefined)?.trim().toLowerCase()

  if (import.meta.env.DEV && mode !== 'api') {
    let mockPromise: Promise<CommentsAdapter> | null = null
    const getMock = (): Promise<CommentsAdapter> => {
      if (!mockPromise) {
        mockPromise = import('./commentsMock').then((m) => m.createMemoryCommentsAdapter())
      }
      return mockPromise
    }

    return {
      isMock: true,
      async list(params) {
        return (await getMock()).list(params)
      },
      async submit(payload) {
        return (await getMock()).submit(payload)
      },
    }
  }

  return createApiCommentsAdapter()
}
