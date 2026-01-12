import type { Case, CaseListResponse, CaseUpdate, CasesQuery } from '../types'
import { mockFetch } from './mockServer'

type ApiError = {
  message: string
  status: number
}

type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const USE_MOCK = !API_BASE_URL || import.meta.env.VITE_USE_MOCK === 'true'

const fetcher: FetchLike = USE_MOCK ? (mockFetch as FetchLike) : fetch

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const getAuthHeaders = () => {
  const token = localStorage.getItem('compliance_token') || import.meta.env.VITE_AUTH_TOKEN
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const buildUrl = (path: string, query?: Record<string, string | number | undefined>) => {
  const base = API_BASE_URL || 'http://localhost'
  const url = new URL(path, base)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === '') return
      url.searchParams.set(key, String(value))
    })
  }
  return url.toString()
}

const shouldRetry = (status: number) => status === 429 || status >= 500

const normalizeCase = (record: Case): Case => ({
  ...record,
  auditTrail: record.auditTrail ?? [],
  comments: record.comments ?? [],
  attachments: record.attachments ?? [],
})

const request = async <T>(
  path: string,
  options: RequestInit = {},
  retries = 2,
): Promise<T> => {
  const url = path.startsWith('http') ? path : buildUrl(path)

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetcher(url, {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const message = (await response.text()) || 'Unexpected API error.'
        if (shouldRetry(response.status) && attempt < retries) {
          await sleep(300 * (attempt + 1))
          continue
        }
        const error: ApiError = {
          message,
          status: response.status,
        }
        throw error
      }

      return (await response.json()) as T
    } catch (error) {
      if (attempt < retries) {
        await sleep(300 * (attempt + 1))
        continue
      }
      if (error instanceof Error) {
        const apiError: ApiError = {
          message: error.message,
          status: 0,
        }
        throw apiError
      }
      throw error
    }
  }

  throw new Error('Request failed after retries.')
}

const queryToParams = (query: CasesQuery) => {
  return {
    search: query.search,
    status: query.status,
    riskLevel: query.riskLevel,
    updatedWithinDays: query.updatedWithinDays,
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
    page: query.page,
    pageSize: query.pageSize,
  }
}

export const getCases = async (query: CasesQuery): Promise<CaseListResponse> => {
  const url = buildUrl('/cases', queryToParams(query))
  const response = await request<CaseListResponse>(url)
  return {
    ...response,
    data: response.data.map((record) => normalizeCase(record)),
  }
}

export const getCase = async (id: string): Promise<Case> => {
  const record = await request<Case>(`/cases/${id}`)
  return normalizeCase(record)
}

export const updateCase = async (id: string, payload: CaseUpdate, actor?: string): Promise<Case> => {
  const record = await request<Case>(`/cases/${id}`, {
    method: 'PUT',
    headers: actor ? { 'X-Actor': actor } : undefined,
    body: JSON.stringify(payload),
  })
  return normalizeCase(record)
}
