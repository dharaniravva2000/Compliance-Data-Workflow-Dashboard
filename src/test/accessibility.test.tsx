import { render } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { describe, expect, it, vi } from 'vitest'
import type { Case, CaseSummary, CasesQuery } from '../types'
import { Dashboard } from '../features/dashboard/Dashboard'

const baseCase: Case = {
  id: 'C-40001',
  clientName: 'Atlas Advisory Group',
  riskScore: 44,
  riskLevel: 'Low',
  status: 'Pending',
  lastUpdated: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  workflowStepIndex: 1,
  workflowCompleted: false,
  workflowLastUpdated: new Date().toISOString(),
  formStatus: 'Draft',
  assignedReviewer: 'Riley Chen',
  jurisdiction: 'United States',
  clientType: 'Individual',
  clientEmail: 'atlas@advisory.com',
  clientPhone: '+1-415-555-4020',
  registrationNumber: undefined,
  dateOfBirth: '1984-01-15',
  sourceOfFunds: 'Personal savings',
  pepStatus: 'No',
  enhancedDueDiligence: false,
  eddNotes: '',
  reviewNotes: 'Initial review pending.',
  rejectionReason: undefined,
  auditTrail: [],
  comments: [],
  attachments: [],
}

const summary: CaseSummary = {
  total: 1,
  pending: 1,
  approved: 0,
  rejected: 0,
}

const query: CasesQuery = {
  page: 1,
  pageSize: 8,
  sortBy: 'lastUpdated',
  sortDirection: 'desc',
}

describe('Accessibility', () => {
  it('dashboard has no obvious a11y violations', async () => {
    const { container } = render(
      <Dashboard
        cases={[baseCase]}
        summary={summary}
        total={1}
        page={1}
        pageSize={8}
        query={query}
        loading={false}
        error={null}
        onSelectCase={vi.fn()}
        onRefresh={vi.fn()}
        onQueryChange={vi.fn()}
      />,
    )

    const results = await axe(container, {
      rules: {
        'landmark-unique': { enabled: false },
      },
    })
    expect(results.violations).toHaveLength(0)
  })
})
