import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Case, CaseUpdate } from '../../types'
import { StatusBadge } from '../../components/StatusBadge'
import { StateMessage } from '../../components/StateMessage'
import { formatDateTime } from '../../utils/format'
import { CaseForm, type CaseFormValues } from './CaseForm'
import { StatusActions } from './StatusActions'
import { WorkflowStepper } from './WorkflowStepper'
import { AuditTrailPanel } from './AuditTrailPanel'
import { CommentsPanel } from './CommentsPanel'
import { AttachmentsPanel } from './AttachmentsPanel'
import { useAuth } from '../../auth'

type CaseDetailProps = {
  caseId: string
  onBack: () => void
  fetchCase: (id: string) => Promise<Case>
  onUpdateCase: (
    id: string,
    payload: CaseUpdate,
    options?: { actor?: string; previousCase?: Case },
  ) => Promise<Case>
}

export const CaseDetail = ({ caseId, onBack, fetchCase, onUpdateCase }: CaseDetailProps) => {
  const { user, permissions } = useAuth()
  const [caseData, setCaseData] = useState<Case | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    setError(null)
    setSaveError(null)

    fetchCase(caseId)
      .then((data) => {
        if (isMounted) {
          setCaseData(data)
          setLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) {
          setError('Unable to load case details.')
          setLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [caseId, fetchCase])

  const handleUpdate = useCallback(
    async (payload: CaseUpdate) => {
      if (!caseData) return
      setIsSaving(true)
      setSaveError(null)
      try {
        const updated = await onUpdateCase(caseData.id, payload, { actor: user.name, previousCase: caseData })
        setCaseData(updated)
      } catch {
        setSaveError('Unable to save changes. Please try again.')
      } finally {
        setIsSaving(false)
      }
    },
    [caseData, onUpdateCase, user.name],
  )

  const handleWorkflowAdvance = useCallback(async () => {
    if (!caseData) return
    if (caseData.workflowCompleted) return
    if (!permissions.canAdvanceWorkflow) return

    const isLastStep = caseData.workflowStepIndex >= 3
    const nextStepIndex = isLastStep ? caseData.workflowStepIndex : caseData.workflowStepIndex + 1
    const workflowCompleted = isLastStep ? true : caseData.workflowCompleted

    await handleUpdate({
      workflowStepIndex: nextStepIndex,
      workflowCompleted,
      workflowLastUpdated: new Date().toISOString(),
    })
  }, [caseData, handleUpdate, permissions.canAdvanceWorkflow])

  const handleSaveDraft = useCallback(
    async (values: CaseFormValues) => {
      await handleUpdate({
        ...values,
        formStatus: 'Draft',
      })
    },
    [handleUpdate],
  )

  const handleSubmit = useCallback(
    async (values: CaseFormValues) => {
      await handleUpdate({
        ...values,
        formStatus: 'Submitted',
      })
    },
    [handleUpdate],
  )

  const handleStatusChange = useCallback(
    async (status: Case['status'], reason?: string) => {
      if (status === 'Approved' && !permissions.canApprove) {
        setSaveError('You do not have permission to approve this case.')
        return
      }
      if (status === 'Rejected' && !permissions.canReject) {
        setSaveError('You do not have permission to reject this case.')
        return
      }
      if (status === 'Rejected' && (!reason || reason.trim().length < 10)) {
        setSaveError('Rejection reason must be at least 10 characters.')
        return
      }
      await handleUpdate({
        status,
        rejectionReason: status === 'Rejected' ? reason?.trim() : undefined,
      })
    },
    [handleUpdate, permissions.canApprove, permissions.canReject],
  )

  const handleAddComment = useCallback(
    async (message: string) => {
      if (!caseData) return
      if (!permissions.canComment) {
        setSaveError('You do not have permission to add comments.')
        return
      }
      const newComment = {
        id: `CM-${Date.now()}`,
        author: user.name,
        message,
        createdAt: new Date().toISOString(),
      }
      await handleUpdate({ comments: [...caseData.comments, newComment] })
    },
    [caseData, handleUpdate, permissions.canComment, user.name],
  )

  const handleAddAttachment = useCallback(
    async (file: File) => {
      if (!caseData) return
      if (!permissions.canUpload) {
        setSaveError('You do not have permission to upload evidence.')
        return
      }
      const newAttachment = {
        id: `AT-${Date.now()}`,
        fileName: file.name,
        size: file.size,
        uploadedAt: new Date().toISOString(),
        uploadedBy: user.name,
      }
      await handleUpdate({ attachments: [...caseData.attachments, newAttachment] })
    },
    [caseData, handleUpdate, permissions.canUpload, user.name],
  )

  const detailSummary = useMemo(() => {
    if (!caseData) return null
    return [
      { label: 'Case ID', value: caseData.id },
      { label: 'Client name', value: caseData.clientName },
      { label: 'Assigned reviewer', value: caseData.assignedReviewer },
      { label: 'Risk score', value: `${caseData.riskScore} (${caseData.riskLevel})` },
      { label: 'Jurisdiction', value: caseData.jurisdiction },
      { label: 'Client type', value: caseData.clientType },
      { label: 'Form status', value: caseData.formStatus },
      { label: 'Last updated', value: formatDateTime(caseData.lastUpdated) },
    ]
  }, [caseData])

  if (loading) {
    return <StateMessage title="Loading case" message="Retrieving case detail." />
  }

  if (error || !caseData) {
    return (
      <StateMessage
        title="Case unavailable"
        message={error || 'Case data could not be loaded.'}
        actionLabel="Back to dashboard"
        onAction={onBack}
        tone="error"
      />
    )
  }

  return (
    <section className="case-detail" aria-label={`Case ${caseData.id} details`} aria-busy={isSaving}>
      <header className="detail-header">
        <button type="button" className="button tertiary" onClick={onBack}>
          Back to cases
        </button>
        <div>
          <p className="eyebrow">Case {caseData.id}</p>
          <h1>{caseData.clientName}</h1>
          <div className="detail-meta">
            <StatusBadge status={caseData.status} />
            <span className="meta-item">Last updated {formatDateTime(caseData.lastUpdated)}</span>
          </div>
        </div>
        {isSaving ? (
          <div className="saving-indicator" role="status" aria-live="polite">
            Saving updates...
          </div>
        ) : null}
        {saveError ? (
          <div className="save-error" role="alert">
            {saveError}
          </div>
        ) : null}
      </header>

      <div className="detail-grid">
        <section className="detail-summary" aria-label="Case summary">
          <div className="section-header">
            <div>
              <h2>Summary</h2>
              <p className="section-subtitle">Read-only snapshot for audit review.</p>
            </div>
          </div>
          <dl>
            {detailSummary?.map((item) => (
              <div key={item.label} className="detail-row">
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
          {caseData.rejectionReason ? (
            <div className="rejection-panel">
              <p className="rejection-title">Rejection reason</p>
              <p>{caseData.rejectionReason}</p>
            </div>
          ) : null}
        </section>

        <div className="detail-stack">
          <WorkflowStepper
            currentStepIndex={caseData.workflowStepIndex}
            workflowCompleted={caseData.workflowCompleted}
            onAdvance={handleWorkflowAdvance}
            disabled={!permissions.canAdvanceWorkflow || isSaving}
          />
          <StatusActions
            status={caseData.status}
            workflowStepIndex={caseData.workflowStepIndex}
            workflowCompleted={caseData.workflowCompleted}
            onStatusChange={handleStatusChange}
            isSaving={isSaving}
            canApprove={permissions.canApprove}
            canReject={permissions.canReject}
          />
        </div>
      </div>

      <div className="detail-secondary">
        <AuditTrailPanel auditTrail={caseData.auditTrail} />
        <div className="detail-stack">
          <AttachmentsPanel
            attachments={caseData.attachments}
            isSaving={isSaving}
            canUpload={permissions.canUpload}
            onAddAttachment={handleAddAttachment}
          />
          <CommentsPanel
            comments={caseData.comments}
            isSaving={isSaving}
            canComment={permissions.canComment}
            onAddComment={handleAddComment}
          />
        </div>
      </div>

      <CaseForm
        key={caseData.id}
        caseData={caseData}
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        isSaving={isSaving}
        canEdit={permissions.canEdit}
      />
    </section>
  )
}
