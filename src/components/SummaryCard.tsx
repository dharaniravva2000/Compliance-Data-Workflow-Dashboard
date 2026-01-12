import { memo } from 'react'

type SummaryCardProps = {
  label: string
  value: number
  helper: string
}

export const SummaryCard = memo(({ label, value, helper }: SummaryCardProps) => {
  return (
    <article className="summary-card">
      <p className="summary-label">{label}</p>
      <p className="summary-value">{value}</p>
      <p className="summary-helper">{helper}</p>
    </article>
  )
})

SummaryCard.displayName = 'SummaryCard'
