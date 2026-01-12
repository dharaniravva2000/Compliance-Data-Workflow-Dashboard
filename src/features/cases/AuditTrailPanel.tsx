import type { AuditEvent } from '../../types'
import { formatDateTime } from '../../utils/format'

type AuditTrailPanelProps = {
  auditTrail: AuditEvent[]
}

export const AuditTrailPanel = ({ auditTrail }: AuditTrailPanelProps) => {
  const sortedTrail = [...auditTrail].sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime(),
  )

  return (
    <section className="audit-trail" aria-labelledby="audit-heading">
      <div className="section-header">
        <div>
          <h2 id="audit-heading">Audit trail</h2>
          <p className="section-subtitle">Chronological log of compliance actions.</p>
        </div>
      </div>
      {sortedTrail.length === 0 ? (
        <p className="muted">No audit events recorded yet.</p>
      ) : (
        <ol className="audit-list">
          {sortedTrail.map((event) => (
            <li key={event.id} className="audit-item">
              <div className="audit-meta">
                <p className="audit-action">{event.action}</p>
                <p className="audit-actor">{event.actor}</p>
              </div>
              <div>
                <p className="audit-time">{formatDateTime(event.occurredAt)}</p>
                {event.details ? <p className="audit-details">{event.details}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
