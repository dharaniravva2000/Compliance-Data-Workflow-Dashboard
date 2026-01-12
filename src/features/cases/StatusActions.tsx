import { useMemo, useState } from 'react'
import type { CaseStatus } from '../../types'
import { StatusBadge } from '../../components/StatusBadge'

type StatusActionsProps = {
  status: CaseStatus
  workflowStepIndex: number
  workflowCompleted: boolean
  onStatusChange: (status: CaseStatus, reason?: string) => void
  isSaving: boolean
  canApprove: boolean
  canReject: boolean
}

export const StatusActions = ({
  status,
  workflowStepIndex,
  workflowCompleted,
  onStatusChange,
  isSaving,
  canApprove,
  canReject,
}: StatusActionsProps) => {
  const [rejectionReason, setRejectionReason] = useState('')

  const workflowReady = useMemo(() => {
    return workflowCompleted || workflowStepIndex >= 2
  }, [workflowCompleted, workflowStepIndex])

  if (status !== 'Pending') {
    return (
      <section className="status-actions" aria-labelledby="status-heading">
        <div className="section-header">
          <div>
            <h2 id="status-heading">Status decision</h2>
            <p className="section-subtitle">Final decision for this case.</p>
          </div>
        </div>
        <div className="status-summary">
          <StatusBadge status={status} />
          <p className="status-text">Decision already recorded.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="status-actions" aria-labelledby="status-heading">
      <div className="section-header">
        <div>
          <h2 id="status-heading">Status decision</h2>
          <p className="section-subtitle">Approval or rejection requires a completed review.</p>
        </div>
      </div>

      <div className="status-action-grid">
        <div className="status-card">
          <h3>Approve</h3>
          <p className="muted">Finalize the case once all steps are complete.</p>
          <button
            type="button"
            className="button primary"
            onClick={() => onStatusChange('Approved')}
            disabled={!workflowReady || !canApprove || isSaving}
          >
            Approve case
          </button>
          {!workflowReady ? <p className="hint">Complete workflow steps before approving.</p> : null}
          {!canApprove ? <p className="hint">You do not have permission to approve.</p> : null}
        </div>
        <div className="status-card">
          <h3>Reject</h3>
          <p className="muted">Rejection requires a clear audit-ready reason.</p>
          <label htmlFor="rejection-reason" className="label">
            Rejection reason
          </label>
          <textarea
            id="rejection-reason"
            rows={3}
            value={rejectionReason}
            onChange={(event) => setRejectionReason(event.target.value)}
            placeholder="Provide the compliance justification for rejection"
            aria-describedby="rejection-hint"
            aria-invalid={rejectionReason.trim().length > 0 && rejectionReason.trim().length < 10}
            disabled={!canReject || isSaving}
          />
          <button
            type="button"
            className="button danger"
            onClick={() => onStatusChange('Rejected', rejectionReason)}
            disabled={!workflowReady || !canReject || isSaving || rejectionReason.trim().length < 10}
            aria-disabled={!workflowReady || !canReject || rejectionReason.trim().length < 10}
          >
            Reject case
          </button>
          <p className="hint" id="rejection-hint">
            Minimum 10 characters required.
          </p>
          {!workflowReady ? <p className="hint">Complete workflow steps before rejecting.</p> : null}
          {!canReject ? <p className="hint">You do not have permission to reject.</p> : null}
        </div>
      </div>
    </section>
  )
}
