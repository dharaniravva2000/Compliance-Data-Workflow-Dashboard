export type CaseStatus = 'Pending' | 'Approved' | 'Rejected'
export type RiskLevel = 'Low' | 'Medium' | 'High'
export type WorkflowStep = 'Review' | 'Validate' | 'Approve' | 'Submit'
export type CaseFormStatus = 'Draft' | 'Submitted'
export type CaseSortKey = 'id' | 'clientName' | 'riskScore' | 'status' | 'lastUpdated'

export type Role = 'Reviewer' | 'Approver' | 'Admin' | 'ReadOnly'

export type User = {
  id: string
  name: string
  role: Role
}

export type AuditEvent = {
  id: string
  action: string
  actor: string
  occurredAt: string
  details?: string
}

export type Comment = {
  id: string
  author: string
  message: string
  createdAt: string
}

export type Attachment = {
  id: string
  fileName: string
  size: number
  uploadedAt: string
  uploadedBy: string
}

export type Case = {
  id: string
  clientName: string
  riskScore: number
  riskLevel: RiskLevel
  status: CaseStatus
  lastUpdated: string
  createdAt: string
  workflowStepIndex: number
  workflowCompleted: boolean
  workflowLastUpdated: string
  formStatus: CaseFormStatus
  assignedReviewer: string
  jurisdiction: string
  clientType: 'Individual' | 'Business'
  clientEmail: string
  clientPhone: string
  registrationNumber?: string
  dateOfBirth?: string
  sourceOfFunds: string
  pepStatus: 'Yes' | 'No'
  enhancedDueDiligence: boolean
  eddNotes?: string
  reviewNotes: string
  rejectionReason?: string
  auditTrail: AuditEvent[]
  comments: Comment[]
  attachments: Attachment[]
}

export type CaseUpdate = Partial<Omit<Case, 'id' | 'createdAt'>>

export type CasesQuery = {
  search?: string
  status?: CaseStatus
  riskLevel?: RiskLevel
  updatedWithinDays?: number
  sortBy?: CaseSortKey
  sortDirection?: 'asc' | 'desc'
  page?: number
  pageSize?: number
}

export type CaseSummary = {
  total: number
  pending: number
  approved: number
  rejected: number
}

export type CaseListResponse = {
  data: Case[]
  total: number
  page: number
  pageSize: number
  summary: CaseSummary
}
