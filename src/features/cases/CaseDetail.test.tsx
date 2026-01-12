import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Case } from '../../types'
import { CaseDetail } from './CaseDetail'
import { AuthProvider } from '../../auth'

const rejectedCase: Case = {
  id: 'C-30001',
  clientName: 'Beaconline Securities',
  riskScore: 62,
  riskLevel: 'Medium',
  status: 'Rejected',
  lastUpdated: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  workflowStepIndex: 2,
  workflowCompleted: false,
  workflowLastUpdated: new Date().toISOString(),
  formStatus: 'Submitted',
  assignedReviewer: 'Morgan Hughes',
  jurisdiction: 'Canada',
  clientType: 'Business',
  clientEmail: 'review@beaconline.com',
  clientPhone: '+1-415-555-3010',
  registrationNumber: 'REG-3010',
  dateOfBirth: '',
  sourceOfFunds: 'Investment capital',
  pepStatus: 'No',
  enhancedDueDiligence: false,
  eddNotes: '',
  reviewNotes: 'Documentation incomplete for approval.',
  rejectionReason: 'Missing beneficial ownership documentation.',
  auditTrail: [],
  comments: [],
  attachments: [],
}

describe('CaseDetail', () => {
  it('renders rejection reason when case is rejected', async () => {
    const fetchCase = vi.fn().mockResolvedValue(rejectedCase)
    const onUpdateCase = vi.fn().mockResolvedValue(rejectedCase)

    render(
      <AuthProvider>
        <CaseDetail
          caseId="C-30001"
          onBack={vi.fn()}
          fetchCase={fetchCase}
          onUpdateCase={onUpdateCase}
        />
      </AuthProvider>,
    )

    expect(await screen.findByText(/Rejection reason/i)).toBeInTheDocument()
    expect(screen.getByText(/Missing beneficial ownership documentation/i)).toBeInTheDocument()
  })
})
