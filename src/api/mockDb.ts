import type { Attachment, AuditEvent, Case, CaseStatus, Comment, RiskLevel } from '../types'

const reviewerPool = [
  'Avery Coleman',
  'Jordan Patel',
  'Riley Chen',
  'Morgan Hughes',
  'Taylor Brooks',
  'Quinn Diaz',
]

const jurisdictions = [
  'United States',
  'United Kingdom',
  'Canada',
  'Germany',
  'Singapore',
  'Australia',
]

const sourcesOfFunds = [
  'Operating revenue',
  'Investment capital',
  'Personal savings',
  'Asset liquidation',
  'Parent company funding',
]

const evidenceFiles = [
  'EDD-summary.pdf',
  'source-of-funds-letter.pdf',
  'client-registration.pdf',
  'pep-screening-report.pdf',
]

const commentLibrary = [
  'Requested updated documentation for beneficial ownership verification.',
  'Reviewed risk escalation notes and confirmed monitoring cadence.',
  'Awaiting final approvals from compliance leadership.',
  'Client provided supplemental source of funds evidence.',
]

const clientNames = [
  'Northbridge Capital',
  'Summit Ridge Partners',
  'Atlas Advisory Group',
  'Blue Horizon Holdings',
  'Harborlight Financial',
  'Aspen Ridge Family Office',
  'Crescent Bay Wealth',
  'Sterling Peak Advisors',
  'Foundry Asset Management',
  'Willowgate Investments',
  'Hawthorne Trust',
  'Beaconline Securities',
  'Riverstone Legacy',
  'Lighthouse Credit Partners',
  'Oaktree Compliance Services',
  'Juniper Private Markets',
  'Brightline Capital',
  'Everwell Advisors',
  'Pinecrest Financial',
  'Solstice Equity',
  'Granite Harbor Funds',
  'Meridian Wealth Partners',
  'Fairview Corporate Finance',
  'Keystone Institutional',
  'Silvercrest Holdings',
  'Ironwood Strategic',
  'Prospect Ridge Advisors',
  'Cobalt Harbor Capital',
  'Whitehall Advisory',
  'Redwood Investment Office',
]

const today = new Date()

const buildRiskLevel = (score: number): RiskLevel => {
  if (score >= 75) return 'High'
  if (score >= 50) return 'Medium'
  return 'Low'
}

const buildStatus = (index: number): CaseStatus => {
  if (index % 7 === 0) return 'Rejected'
  if (index % 4 === 0) return 'Approved'
  return 'Pending'
}

const buildWorkflow = (status: CaseStatus) => {
  if (status === 'Approved') {
    return { workflowStepIndex: 3, workflowCompleted: true }
  }
  if (status === 'Rejected') {
    return { workflowStepIndex: 2, workflowCompleted: false }
  }
  return { workflowStepIndex: 1, workflowCompleted: false }
}

const createAuditEvent = (action: string, actor: string, occurredAt: string, details?: string): AuditEvent => {
  return {
    id: `EV-${Math.random().toString(36).slice(2, 9)}`,
    action,
    actor,
    occurredAt,
    details,
  }
}

const seedCases = (): Case[] => {
  return clientNames.map((clientName, index) => {
    const riskScore = 30 + ((index * 7) % 70)
    const riskLevel = buildRiskLevel(riskScore)
    const status = buildStatus(index)
    const createdAt = new Date(today.getTime() - (40 + index) * 86400000).toISOString()
    const lastUpdated = new Date(today.getTime() - (index % 12) * 86400000).toISOString()
    const workflow = buildWorkflow(status)
    const clientType = index % 3 === 0 ? 'Business' : 'Individual'
    const registrationNumber = clientType === 'Business' ? `REG-${1000 + index}` : undefined
    const dateOfBirth = clientType === 'Individual' ? `198${index % 10}-0${(index % 9) + 1}-15` : undefined
    const reviewer = reviewerPool[index % reviewerPool.length]

    const auditTrail: AuditEvent[] = [
      createAuditEvent('Case created', 'System', createdAt, 'Initial intake record created.'),
      createAuditEvent('Review assigned', reviewer, createdAt, 'Assigned primary reviewer.'),
    ]

    if (status === 'Approved') {
      auditTrail.push(
        createAuditEvent('Status changed to Approved', reviewer, lastUpdated, 'Compliance approval granted.'),
      )
    }

    if (status === 'Rejected') {
      auditTrail.push(
        createAuditEvent('Status changed to Rejected', reviewer, lastUpdated, 'Documentation reflects missing items.'),
      )
    }

    const comments: Comment[] = index % 3 === 0
      ? [
          {
            id: `CM-${index}`,
            author: reviewer,
            message: commentLibrary[index % commentLibrary.length],
            createdAt: lastUpdated,
          },
        ]
      : []

    const attachments: Attachment[] = riskLevel === 'High'
      ? [
          {
            id: `AT-${index}`,
            fileName: evidenceFiles[index % evidenceFiles.length],
            size: 320000 + index * 1200,
            uploadedAt: lastUpdated,
            uploadedBy: reviewer,
          },
        ]
      : []

    return {
      id: `C-${10420 + index}`,
      clientName,
      riskScore,
      riskLevel,
      status,
      lastUpdated,
      createdAt,
      workflowStepIndex: workflow.workflowStepIndex,
      workflowCompleted: workflow.workflowCompleted,
      workflowLastUpdated: lastUpdated,
      formStatus: index % 5 === 0 ? 'Submitted' : 'Draft',
      assignedReviewer: reviewer,
      jurisdiction: jurisdictions[index % jurisdictions.length],
      clientType,
      clientEmail: `compliance.${index}@${clientName.replace(/\s+/g, '').toLowerCase()}.com`,
      clientPhone: `+1-415-555-${(1000 + index).toString().slice(-4)}`,
      registrationNumber,
      dateOfBirth,
      sourceOfFunds: sourcesOfFunds[index % sourcesOfFunds.length],
      pepStatus: index % 4 === 0 ? 'Yes' : 'No',
      enhancedDueDiligence: riskLevel === 'High',
      eddNotes: riskLevel === 'High' ? 'Enhanced due diligence underway. Source of funds verification required.' : '',
      reviewNotes:
        riskLevel === 'High'
          ? 'Requires secondary approval and monitoring cadence adjustment.'
          : 'Standard monitoring cadence applied.',
      rejectionReason: status === 'Rejected' ? 'Insufficient documentation provided within review window.' : undefined,
      auditTrail,
      comments,
      attachments,
    }
  })
}

let cases = seedCases()

const cloneCase = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export const resetMockDb = () => {
  cases = seedCases()
}

export const listCases = (): Case[] => cloneCase(cases)

export const findCase = (id: string): Case | undefined => {
  return cloneCase(cases.find((entry) => entry.id === id))
}

const buildAuditAction = (previous: Case, update: Partial<Case>): { action: string; details?: string } => {
  if (update.status && update.status !== previous.status) {
    return { action: `Status changed to ${update.status}` }
  }

  if (
    typeof update.workflowStepIndex === 'number' &&
    update.workflowStepIndex !== previous.workflowStepIndex
  ) {
    return {
      action: `Workflow advanced to step ${update.workflowStepIndex + 1}`,
    }
  }

  if (update.formStatus && update.formStatus !== previous.formStatus) {
    return { action: `Form marked ${update.formStatus}` }
  }

  if (update.comments && update.comments.length > previous.comments.length) {
    return { action: 'Comment added' }
  }

  if (update.attachments && update.attachments.length > previous.attachments.length) {
    return { action: 'Evidence attached' }
  }

  const changedFields = Object.keys(update).filter((key) => {
    const typedKey = key as keyof Case
    return update[typedKey] !== previous[typedKey]
  })

  if (changedFields.length > 0) {
    return { action: 'Case updated', details: `Updated fields: ${changedFields.join(', ')}` }
  }

  return { action: 'Case updated' }
}

export const updateCase = (id: string, update: Partial<Case>, actor = 'System'): Case | undefined => {
  const index = cases.findIndex((entry) => entry.id === id)
  if (index === -1) return undefined

  const previous = cases[index]
  const now = new Date().toISOString()
  const updatedCase: Case = {
    ...previous,
    ...update,
    lastUpdated: now,
  }

  if (!update.auditTrail) {
    const audit = buildAuditAction(previous, update)
    updatedCase.auditTrail = [
      ...previous.auditTrail,
      createAuditEvent(audit.action, actor, now, audit.details),
    ]
  }

  cases[index] = updatedCase
  return cloneCase(updatedCase)
}
