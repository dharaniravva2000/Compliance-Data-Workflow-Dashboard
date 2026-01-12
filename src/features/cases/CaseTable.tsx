import type { Case, CaseSortKey, CaseStatus, CasesQuery, RiskLevel } from '../../types'
import { StatusBadge } from '../../components/StatusBadge'
import { Pagination } from '../../components/Pagination'
import { StateMessage } from '../../components/StateMessage'
import { formatDate } from '../../utils/format'

type DateFilter = 'Any' | '7' | '30' | '90'

type CaseTableProps = {
  cases: Case[]
  total: number
  page: number
  pageSize: number
  query: CasesQuery
  loading: boolean
  error: string | null
  onSelectCase: (caseId: string) => void
  onRefresh: () => void
  onQueryChange: (partial: Partial<CasesQuery>) => void
}

const statusOptions: Array<CaseStatus | 'All'> = ['All', 'Pending', 'Approved', 'Rejected']
const riskOptions: Array<RiskLevel | 'All'> = ['All', 'Low', 'Medium', 'High']

const toDateFilter = (value?: number): DateFilter => {
  if (!value) return 'Any'
  if (value === 7 || value === 30 || value === 90) return String(value) as DateFilter
  return 'Any'
}

export const CaseTable = ({
  cases,
  total,
  page,
  pageSize,
  query,
  loading,
  error,
  onSelectCase,
  onRefresh,
  onQueryChange,
}: CaseTableProps) => {
  const sortKey = query.sortBy || 'lastUpdated'
  const sortDirection = query.sortDirection || 'desc'
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const dateFilter = toDateFilter(query.updatedWithinDays)

  const hasActiveFilters = Boolean(
    query.search || query.status || query.riskLevel || query.updatedWithinDays,
  )

  const toggleSort = (key: CaseSortKey) => {
    const isSame = sortKey === key
    onQueryChange({
      sortBy: key,
      sortDirection: isSame && sortDirection === 'asc' ? 'desc' : 'asc',
      page: 1,
    })
  }

  const ariaSortValue = (key: CaseSortKey) => {
    if (sortKey !== key) return 'none'
    return sortDirection === 'asc' ? 'ascending' : 'descending'
  }

  const handleSearchChange = (value: string) => {
    onQueryChange({ search: value.trim() ? value : undefined, page: 1 })
  }

  const handleStatusChange = (value: CaseStatus | 'All') => {
    onQueryChange({ status: value === 'All' ? undefined : value, page: 1 })
  }

  const handleRiskChange = (value: RiskLevel | 'All') => {
    onQueryChange({ riskLevel: value === 'All' ? undefined : value, page: 1 })
  }

  const handleDateChange = (value: DateFilter) => {
    onQueryChange({
      updatedWithinDays: value === 'Any' ? undefined : Number(value),
      page: 1,
    })
  }

  const resetFilters = () => {
    onQueryChange({
      search: undefined,
      status: undefined,
      riskLevel: undefined,
      updatedWithinDays: undefined,
      page: 1,
    })
  }

  const renderTable = () => {
    if (loading) {
      return <StateMessage title="Loading cases" message="Fetching the latest compliance data." />
    }

    if (error) {
      return (
        <StateMessage
          title="Unable to load cases"
          message="The case list could not be retrieved. Please try again."
          actionLabel="Retry"
          onAction={onRefresh}
          tone="error"
        />
      )
    }

    if (total === 0 && !hasActiveFilters) {
      return (
        <StateMessage
          title="No cases available"
          message="New cases will appear here once intake begins."
        />
      )
    }

    if (total === 0 && hasActiveFilters) {
      return (
        <StateMessage
          title="No matching cases"
          message="Adjust filters or search terms to find the right case."
        />
      )
    }

    return (
      <>
        <div className="table-meta" aria-live="polite">
          <p>
            Showing {cases.length} of {total} matching cases.
          </p>
        </div>
        <div className="table-wrapper" role="region" aria-label="Compliance cases">
          <table className="case-table">
            <caption className="sr-only">Compliance cases table</caption>
            <thead>
              <tr>
                <th scope="col" aria-sort={ariaSortValue('id')}>
                  <button type="button" className="sort-button" onClick={() => toggleSort('id')}>
                    Case ID
                    <span aria-hidden="true">v</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSortValue('clientName')}>
                  <button type="button" className="sort-button" onClick={() => toggleSort('clientName')}>
                    Client name
                    <span aria-hidden="true">v</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSortValue('riskScore')}>
                  <button type="button" className="sort-button" onClick={() => toggleSort('riskScore')}>
                    Risk score
                    <span aria-hidden="true">v</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSortValue('status')}>
                  <button type="button" className="sort-button" onClick={() => toggleSort('status')}>
                    Status
                    <span aria-hidden="true">v</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSortValue('lastUpdated')}>
                  <button type="button" className="sort-button" onClick={() => toggleSort('lastUpdated')}>
                    Last updated
                    <span aria-hidden="true">v</span>
                  </button>
                </th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.id}</td>
                  <td>
                    <div className="client-cell">
                      <span className="client-name">{entry.clientName}</span>
                      <span className="client-meta">{entry.jurisdiction}</span>
                    </div>
                  </td>
                  <td>
                    <div className={`risk-chip risk-${entry.riskLevel.toLowerCase()}`}>
                      {entry.riskScore}
                      <span className="risk-label">{entry.riskLevel}</span>
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={entry.status} />
                  </td>
                  <td>{formatDate(entry.lastUpdated)}</td>
                  <td>
                    <button
                      type="button"
                      className="button tertiary"
                      onClick={() => onSelectCase(entry.id)}
                    >
                      View case
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageCount={pageCount} onPageChange={(next) => onQueryChange({ page: next })} />
      </>
    )
  }

  return (
    <section className="case-table-section" aria-labelledby="case-table-heading" aria-busy={loading}>
      <div className="section-header">
        <div>
          <h2 id="case-table-heading">Compliance cases</h2>
          <p className="section-subtitle">Search, sort, and prioritize the active queue.</p>
        </div>
      </div>

      <form className="filters" aria-label="Case filters" onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor="case-search">Search</label>
          <input
            id="case-search"
            type="search"
            placeholder="Search by case ID or client name"
            value={query.search || ''}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={query.status || 'All'}
            onChange={(event) => handleStatusChange(event.target.value as CaseStatus | 'All')}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="risk-filter">Risk level</label>
          <select
            id="risk-filter"
            value={query.riskLevel || 'All'}
            onChange={(event) => handleRiskChange(event.target.value as RiskLevel | 'All')}
          >
            {riskOptions.map((risk) => (
              <option key={risk} value={risk}>
                {risk}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="date-filter">Updated within</label>
          <select
            id="date-filter"
            value={dateFilter}
            onChange={(event) => handleDateChange(event.target.value as DateFilter)}
          >
            <option value="Any">Any time</option>
            <option value="7">7 days</option>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
          </select>
        </div>
        <div className="filter-actions">
          <button type="button" className="button secondary" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      </form>

      {renderTable()}
    </section>
  )
}
