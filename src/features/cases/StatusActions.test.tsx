import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StatusActions } from './StatusActions'

describe('StatusActions', () => {
  it('allows approval and enforces rejection reason', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()

    render(
      <StatusActions
        status="Pending"
        workflowStepIndex={2}
        workflowCompleted={false}
        onStatusChange={onStatusChange}
        isSaving={false}
        canApprove
        canReject
      />,
    )

    const approveButton = screen.getByRole('button', { name: /Approve case/i })
    expect(approveButton).toBeEnabled()
    await user.click(approveButton)
    expect(onStatusChange).toHaveBeenCalledWith('Approved')

    const rejectButton = screen.getByRole('button', { name: /Reject case/i })
    expect(rejectButton).toBeDisabled()

    await user.type(screen.getByLabelText(/Rejection reason/i), 'Incomplete documentation received.')
    expect(rejectButton).toBeEnabled()

    await user.click(rejectButton)
    expect(onStatusChange).toHaveBeenCalledWith('Rejected', 'Incomplete documentation received.')
  })
})
