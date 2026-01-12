import type { Case, CaseSortKey, CaseStatus, CaseSummary, RiskLevel } from '../types'
import { findCase, listCases, updateCase } from './mockDb'

type MockResponse = {
  ok: boolean
  status: number
  json: () => Promise<unknown>
  text: () => Promise<string>
}

type HeadersLike = HeadersInit | undefined

type SortDirection = 'asc' | 'desc'

type CaseQuery = {
  search?: string
  status?: CaseStatus
  riskLevel?: RiskLevel
  updatedWithinDays?: number
  sortBy?: CaseSortKey
  sortDirection?: SortDirection
  page?: number
  pageSize?: number
}

const respond = (status: number, payload: unknown): MockResponse => {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
    text: async () => JSON.stringify(payload),
  }
}

const withDelay = async (minDelay = 250) => {
  await new Promise((resolve) => setTimeout(resolve, minDelay))
}

const parseBody = (body: BodyInit | null | undefined): Partial<Case> => {
  if (!body) return {}
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as Partial<Case>
    } catch {
      return {}
    }
  }
  return {}
}

const getHeader = (headers: HeadersLike, key: string): string | undefined => {
  if (!headers) return undefined
  if (headers instanceof Headers) return headers.get(key) ?? undefined
  if (Array.isArray(headers)) {
    const entry = headers.find(([name]) => name.toLowerCase() === key.toLowerCase())
    return entry?.[1]
  }
  const record = headers as Record<string, string>
  return record[key] || record[key.toLowerCase()]
}

const parseQuery = (url: URL): CaseQuery => {
  const updatedWithin = url.searchParams.get('updatedWithinDays')
  const page = Number(url.searchParams.get('page') || '1')
  const pageSize = Number(url.searchParams.get('pageSize') || '8')

  return {
    search: url.searchParams.get('search') || undefined,
    status: (url.searchParams.get('status') as CaseStatus | null) || undefined,
    riskLevel: (url.searchParams.get('riskLevel') as RiskLevel | null) || undefined,
    updatedWithinDays: updatedWithin ? Number(updatedWithin) : undefined,
    sortBy: (url.searchParams.get('sortBy') as CaseSortKey | null) || undefined,
    sortDirection: (url.searchParams.get('sortDirection') as SortDirection | null) || undefined,
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 8,
  }
}

const buildSummary = (cases: Case[]): CaseSummary => {
  return cases.reduce(
    (acc, entry) => {
      acc.total += 1
      if (entry.status === 'Pending') acc.pending += 1
      if (entry.status === 'Approved') acc.approved += 1
      if (entry.status === 'Rejected') acc.rejected += 1
      return acc
    },
    { total: 0, pending: 0, approved: 0, rejected: 0 },
  )
}

const filterCases = (cases: Case[], query: CaseQuery): Case[] => {
  const term = query.search?.trim().toLowerCase()
  const cutoff = query.updatedWithinDays
    ? Date.now() - query.updatedWithinDays * 86400000
    : null

  return cases.filter((entry) => {
    if (query.status && entry.status !== query.status) return false
    if (query.riskLevel && entry.riskLevel !== query.riskLevel) return false
    if (cutoff !== null) {
      const updatedAt = new Date(entry.lastUpdated).getTime()
      if (updatedAt < cutoff) return false
    }
    if (term) {
      const matchesId = entry.id.toLowerCase().includes(term)
      const matchesName = entry.clientName.toLowerCase().includes(term)
      return matchesId || matchesName
    }
    return true
  })
}

const sortCases = (cases: Case[], sortBy: CaseSortKey, sortDirection: SortDirection): Case[] => {
  const direction = sortDirection === 'asc' ? 1 : -1
  return [...cases].sort((a, b) => {
    if (sortBy === 'riskScore') {
      return (a.riskScore - b.riskScore) * direction
    }
    if (sortBy === 'lastUpdated') {
      return (new Date(a.lastUpdated).getTime() - new Date(b.lastUpdated).getTime()) * direction
    }
    const left = String(a[sortBy]).toLowerCase()
    const right = String(b[sortBy]).toLowerCase()
    return left.localeCompare(right) * direction
  })
}

const paginate = (cases: Case[], page: number, pageSize: number): Case[] => {
  const start = (page - 1) * pageSize
  return cases.slice(start, start + pageSize)
}

export const mockFetch = async (
  path: string,
  options: RequestInit = {},
): Promise<MockResponse> => {
  const method = (options.method || 'GET').toUpperCase()
  const url = new URL(path, 'http://localhost')

  await withDelay()

  if (url.pathname === '/cases' && method === 'GET') {
    const query = parseQuery(url)
    const allCases = listCases()
    const summary = buildSummary(allCases)
    const filtered = filterCases(allCases, query)
    const sorted = sortCases(filtered, query.sortBy || 'lastUpdated', query.sortDirection || 'desc')
    const pageSize = query.pageSize || 8
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
    const safePage = Math.min(query.page || 1, pageCount)
    const paged = paginate(sorted, safePage, pageSize)

    return respond(200, {
      data: paged,
      total: filtered.length,
      page: safePage,
      pageSize,
      summary,
    })
  }

  if (url.pathname.startsWith('/cases/') && method === 'GET') {
    const caseId = url.pathname.split('/')[2]
    const record = findCase(caseId)
    if (!record) {
      return respond(404, { message: 'Case not found.' })
    }
    return respond(200, record)
  }

  if (url.pathname.startsWith('/cases/') && method === 'PUT') {
    const caseId = url.pathname.split('/')[2]
    const payload = parseBody(options.body)
    const actor = getHeader(options.headers, 'x-actor') || 'System'
    const updated = updateCase(caseId, payload, actor)
    if (!updated) {
      return respond(404, { message: 'Case not found.' })
    }
    return respond(200, updated)
  }

  return respond(404, { message: 'Endpoint not implemented.' })
}
