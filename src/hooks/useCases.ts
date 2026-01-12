import { useCallback, useSyncExternalStore } from 'react'
import type { Case, CaseUpdate, CasesQuery } from '../types'
import { casesStore } from '../state/casesStore'

type UpdateOptions = {
  actor?: string
  previousCase?: Case
}

export const useCases = () => {
  const state = useSyncExternalStore(
    casesStore.subscribe,
    casesStore.getSnapshot,
    casesStore.getSnapshot,
  )

  const refresh = useCallback((query?: CasesQuery) => {
    void casesStore.refresh(query)
  }, [])

  const setQuery = useCallback((partial: Partial<CasesQuery>) => {
    casesStore.setQuery(partial)
  }, [])

  const updateCase = useCallback((id: string, payload: CaseUpdate, options?: UpdateOptions) => {
    return casesStore.updateCase(id, payload, options)
  }, [])

  const getCaseById = useCallback((id: string) => {
    return casesStore.getCaseById(id)
  }, [])

  return {
    ...state,
    refresh,
    setQuery,
    updateCase,
    getCaseById,
  }
}
