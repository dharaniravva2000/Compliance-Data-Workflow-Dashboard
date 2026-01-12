import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Case, CasesQuery } from '../../types'
import { CaseTable } from './CaseTable'

const baseCase: Case = {
  id: 'C-10001',
  clientName: 'Northbridge Capital',
  riskScore: 82,
  riskLevel: 'High',
  status: 'Pending',
  lastUpdated: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  workflowStepIndex: 1,
  workflowCompleted: false,
  workflowLastUpdated: new Date().toISOString(),
  formStatus: 'Draft',
  assignedReviewer: 'Jordan Patel',
  jurisdiction: 'United States',
  clientType: 'Business',
  clientEmail: 'contact@northbridgecapital.com',
  clientPhone: '+1-415-555-1001',
  registrationNumber: 'REG-1001',
  dateOfBirth: '',
  sourceOfFunds: 'Operating revenue',
  pepStatus: 'No',
  enhancedDueDiligence: true,
  eddNotes: 'EDD steps documented in the case file for audit.',
  reviewNotes: 'Initial review completed, pending validation.',
  auditTrail: [],
  comments: [],
  attachments: [],
}

const baseQuery: CasesQuery = {
  page: 1,
  pageSize: 8,
  sortBy: 'lastUpdated',
  sortDirection: 'desc',
}

describe('CaseTable', () => {
  it('renders column headers and case rows', async () => {
    const user = userEvent.setup()
    const onSelectCase = vi.fn()
    const onQueryChange = vi.fn()

    render(
      <CaseTable
        cases={[baseCase]}
        total={1}
        page={1}
        pageSize={8}
        query={baseQuery}
        loading={false}
        error={null}
        onSelectCase={onSelectCase}
        onRefresh={vi.fn()}
        onQueryChange={onQueryChange}
      />,
    )

    expect(screen.getByRole('columnheader', { name: /Case ID/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Client name/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Risk score/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Status/i })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: /Last updated/i })).toBeInTheDocument()

    expect(screen.getByText('C-10001')).toBeInTheDocument()
    expect(screen.getByText('Northbridge Capital')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /View case/i }))
    expect(onSelectCase).toHaveBeenCalledWith('C-10001')

    fireEvent.change(screen.getByLabelText(/Search/i), { target: { value: 'northbridge' } })
    expect(onQueryChange).toHaveBeenCalledWith({ search: 'northbridge', page: 1 })
  })
})
