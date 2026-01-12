import { Routes, Route, useNavigate, useParams } from 'react-router-dom'
import './App.css'
import { Dashboard } from './features/dashboard/Dashboard'
import { CaseDetail } from './features/cases/CaseDetail'
import { useCases } from './hooks/useCases'
import { NetworkStatusBanner } from './components/NetworkStatusBanner'
import { ErrorBoundary } from './components/ErrorBoundary'
import { StateMessage } from './components/StateMessage'
import { useAuth } from './auth'
import { useOnlineStatus } from './hooks/useOnlineStatus'
import type { Role } from './types'

const DashboardRoute = () => {
  const navigate = useNavigate()
  const { cases, summary, total, page, pageSize, query, loading, error, refresh, setQuery } = useCases()

  return (
    <Dashboard
      cases={cases}
      summary={summary}
      total={total}
      page={page}
      pageSize={pageSize}
      query={query}
      loading={loading}
      error={error}
      onSelectCase={(caseId) => navigate(`/cases/${caseId}`)}
      onRefresh={refresh}
      onQueryChange={setQuery}
    />
  )
}

const CaseDetailRoute = () => {
  const { caseId } = useParams()
  const navigate = useNavigate()
  const { updateCase, getCaseById } = useCases()

  if (!caseId) {
    return (
      <StateMessage
        title="Case unavailable"
        message="A case identifier is required to view the detail screen."
        actionLabel="Back to dashboard"
        onAction={() => navigate('/')}
        tone="error"
      />
    )
  }

  return (
    <CaseDetail
      caseId={caseId}
      onBack={() => navigate('/')}
      fetchCase={getCaseById}
      onUpdateCase={updateCase}
    />
  )
}

const NotFoundRoute = () => {
  const navigate = useNavigate()

  return (
    <StateMessage
      title="Page not found"
      message="Return to the dashboard to continue reviewing cases."
      actionLabel="Back to dashboard"
      onAction={() => navigate('/')}
    />
  )
}

const App = () => {
  const { user, setRole } = useAuth()
  const isOnline = useOnlineStatus()

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            CW
          </div>
          <div>
            <p className="brand-title">Compliance Workflow Dashboard</p>
            <p className="brand-subtitle">Financial services oversight</p>
          </div>
        </div>
        <div className="header-meta">
          <div>
            <p className="meta-label">Review window</p>
            <p className="meta-value">Q1 2025 Intake</p>
          </div>
          <div>
            <p className="meta-label">Signed in</p>
            <p className="meta-value">{user.name}</p>
          </div>
          <div className="role-control">
            <label className="meta-label" htmlFor="role-select">
              Role
            </label>
            <select
              id="role-select"
              value={user.role}
              onChange={(event) => setRole(event.target.value as Role)}
            >
              <option value="Reviewer">Reviewer</option>
              <option value="Approver">Approver</option>
              <option value="Admin">Admin</option>
              <option value="ReadOnly">Read-only</option>
            </select>
          </div>
        </div>
      </header>

      <NetworkStatusBanner isOnline={isOnline} />

      <main id="main-content">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<DashboardRoute />} />
            <Route path="/cases/:caseId" element={<CaseDetailRoute />} />
            <Route path="*" element={<NotFoundRoute />} />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  )
}

export default App
