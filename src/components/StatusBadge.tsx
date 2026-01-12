import type { CaseStatus } from '../types'

type StatusBadgeProps = {
  status: CaseStatus
}

const statusLabel: Record<CaseStatus, string> = {
  Pending: 'Pending review',
  Approved: 'Approved',
  Rejected: 'Rejected',
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const className = `status-badge status-${status.toLowerCase()}`
  return (
    <span className={className} aria-label={statusLabel[status]}>
      {status}
    </span>
  )
}
