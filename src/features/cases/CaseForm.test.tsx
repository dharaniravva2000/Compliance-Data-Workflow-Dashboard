import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Case } from '../../types'
import { CaseForm } from './CaseForm'

const caseData: Case = {
  id: 'C-20001',
  clientName: 'Summit Ridge Partners',
  riskScore: 78,
  riskLevel: 'High',
  status: 'Pending',
  lastUpdated: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  workflowStepIndex: 2,
  workflowCompleted: false,
  workflowLastUpdated: new Date().toISOString(),
  formStatus: 'Draft',
  assignedReviewer: 'Avery Coleman',
  jurisdiction: 'United Kingdom',
  clientType: 'Business',
  clientEmail: 'invalid-email',
  clientPhone: '+44 20 5555 1234',
  registrationNumber: 'REG-7788',
  dateOfBirth: '',
  sourceOfFunds: 'Investment capital',
  pepStatus: 'Yes',
  enhancedDueDiligence: false,
  eddNotes: '',
  reviewNotes: 'Short',
  rejectionReason: undefined,
  auditTrail: [],
  comments: [],
  attachments: [],
}

describe('CaseForm', () => {
  it('enforces validation before allowing submit', async () => {
    const user = userEvent.setup()
    const onSaveDraft = vi.fn().mockResolvedValue(undefined)
    const onSubmit = vi.fn().mockResolvedValue(undefined)

    render(
      <CaseForm
        caseData={caseData}
        onSaveDraft={onSaveDraft}
        onSubmit={onSubmit}
        isSaving={false}
        canEdit
      />,
    )

    const submitButton = screen.getByRole('button', { name: /Submit for approval/i })
    expect(submitButton).toBeDisabled()

    const emailInput = screen.getByLabelText(/Primary email/i)
    await user.clear(emailInput)
    await user.type(emailInput, 'compliance@summitridge.com')
    await user.tab()

    const eddCheckbox = screen.getByLabelText(/Enhanced due diligence required/i)
    await user.click(eddCheckbox)

    const eddNotes = screen.getByLabelText(/EDD notes/i)
    await user.type(eddNotes, 'EDD steps completed and verified for audit trail.')

    const reviewNotes = screen.getByLabelText(/Review notes/i)
    await user.clear(reviewNotes)
    await user.type(reviewNotes, 'High risk case reviewed with additional monitoring controls in place.')

    expect(submitButton).toBeEnabled()
  })
})
