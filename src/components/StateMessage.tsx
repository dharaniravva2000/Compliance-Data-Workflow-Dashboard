type StateMessageProps = {
  title: string
  message: string
  actionLabel?: string
  onAction?: () => void
  tone?: 'neutral' | 'error'
}

export const StateMessage = ({
  title,
  message,
  actionLabel,
  onAction,
  tone = 'neutral',
}: StateMessageProps) => {
  return (
    <div
      className={`state-message state-${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
    >
      <div>
        <p className="state-title">{title}</p>
        <p className="state-text">{message}</p>
      </div>
      {actionLabel && onAction ? (
        <button type="button" className="button secondary" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  )
}
