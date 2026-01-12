import type { Case, CaseListResponse, CaseSummary, CaseUpdate, CasesQuery } from '../types'
import * as api from '../api/client'

type CasesState = {
  cases: Case[]
  total: number
  page: number
  pageSize: number
  summary: CaseSummary
  query: CasesQuery
  loading: boolean
  error: string | null
}

type Listener = () => void

type UpdateOptions = {
  actor?: string
  previousCase?: Case
}

const defaultSummary: CaseSummary = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
}

const defaultQuery: CasesQuery = {
  page: 1,
  pageSize: 8,
  sortBy: 'lastUpdated',
  sortDirection: 'desc',
}

let state: CasesState = {
  cases: [],
  total: 0,
  page: 1,
  pageSize: 8,
  summary: defaultSummary,
  query: defaultQuery,
  loading: true,
  error: null,
}

let hasLoaded = false
const listeners = new Set<Listener>()

const emit = () => {
  listeners.forEach((listener) => listener())
}

const setState = (updater: (prev: CasesState) => CasesState) => {
  state = updater(state)
  emit()
}

const adjustSummary = (summary: CaseSummary, previous?: Case['status'], next?: Case['status']) => {
  if (!previous || !next || previous === next) return summary
  const updated = { ...summary }
  if (previous === 'Pending') updated.pending -= 1
  if (previous === 'Approved') updated.approved -= 1
  if (previous === 'Rejected') updated.rejected -= 1
  if (next === 'Pending') updated.pending += 1
  if (next === 'Approved') updated.approved += 1
  if (next === 'Rejected') updated.rejected += 1
  return updated
}

const mergeResponse = (response: CaseListResponse) => {
  setState((prev) => ({
    ...prev,
    cases: response.data,
    total: response.total,
    page: response.page,
    pageSize: response.pageSize,
    summary: response.summary,
    loading: false,
    error: null,
    query: {
      ...prev.query,
      page: response.page,
      pageSize: response.pageSize,
    },
  }))
}

const refresh = async (queryOverride?: CasesQuery) => {
  const nextQuery = { ...state.query, ...queryOverride }
  setState((prev) => ({ ...prev, loading: true, error: null, query: nextQuery }))

  try {
    const response = await api.getCases(nextQuery)
    mergeResponse(response)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load cases.'
    setState((prev) => ({ ...prev, loading: false, error: message }))
  }
}

const ensureLoaded = () => {
  if (!hasLoaded) {
    hasLoaded = true
    void refresh()
  }
}

const setQuery = (partial: Partial<CasesQuery>) => {
  void refresh({ ...state.query, ...partial })
}

const updateCase = async (id: string, payload: CaseUpdate, options: UpdateOptions = {}) => {
  const previousCase = options.previousCase || state.cases.find((entry) => entry.id === id)
  const previousSummary = state.summary
  const now = new Date().toISOString()
  const optimisticStatus = previousCase ? (payload.status ?? previousCase.status) : undefined

  if (previousCase) {
    const optimisticCase: Case = {
      ...previousCase,
      ...payload,
      lastUpdated: now,
    }

    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((entry) => (entry.id === id ? optimisticCase : entry)),
      summary: adjustSummary(prev.summary, previousCase.status, optimisticCase.status),
    }))
  }

  try {
    const updated = await api.updateCase(id, payload, options.actor)

    setState((prev) => ({
      ...prev,
      cases: prev.cases.map((entry) => (entry.id === updated.id ? updated : entry)),
      summary:
        previousCase && optimisticStatus && optimisticStatus !== updated.status
          ? adjustSummary(prev.summary, optimisticStatus, updated.status)
          : prev.summary,
    }))

    return updated
  } catch (error) {
    if (previousCase) {
      setState((prev) => ({
        ...prev,
        cases: prev.cases.map((entry) => (entry.id === id ? previousCase : entry)),
        summary: previousSummary,
      }))
    }
    throw error
  }
}

const getCaseById = async (id: string) => {
  return api.getCase(id)
}

const subscribe = (listener: Listener) => {
  listeners.add(listener)
  ensureLoaded()
  return () => listeners.delete(listener)
}

const getSnapshot = () => state

export const casesStore = {
  subscribe,
  getSnapshot,
  refresh,
  setQuery,
  updateCase,
  getCaseById,
}
