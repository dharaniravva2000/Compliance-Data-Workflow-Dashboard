import type { Case, CaseSummary, CasesQuery } from '../../types'
import { SummaryCard } from '../../components/SummaryCard'
import { CaseTable } from '../cases/CaseTable'

type DashboardProps = {
  cases: Case[]
  summary: CaseSummary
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

export const Dashboard = ({
  cases,
  summary,
  total,
  page,
  pageSize,
  query,
  loading,
  error,
  onSelectCase,
  onRefresh,
  onQueryChange,
}: DashboardProps) => {
  return (
    <section className="dashboard" aria-label="Compliance dashboard overview">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Compliance Workflow</p>
          <h1>Case Overview</h1>
          <p className="subtitle">Monitor intake, review progress, and final decisions.</p>
        </div>
      </header>

      <div className="summary-grid">
        <SummaryCard label="Total cases" value={summary.total} helper="Active pipeline" />
        <SummaryCard label="Pending review" value={summary.pending} helper="Awaiting decision" />
        <SummaryCard label="Approved" value={summary.approved} helper="Cleared to proceed" />
        <SummaryCard label="Rejected" value={summary.rejected} helper="Closed with reason" />
      </div>

      <CaseTable
        cases={cases}
        total={total}
        page={page}
        pageSize={pageSize}
        query={query}
        loading={loading}
        error={error}
        onSelectCase={onSelectCase}
        onRefresh={onRefresh}
        onQueryChange={onQueryChange}
      />
    </section>
  )
}
