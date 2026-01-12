import { useState } from 'react'
import type { Comment } from '../../types'
import { formatDateTime } from '../../utils/format'

type CommentsPanelProps = {
  comments: Comment[]
  isSaving: boolean
  canComment: boolean
  onAddComment: (message: string) => Promise<void>
}

export const CommentsPanel = ({ comments, isSaving, canComment, onAddComment }: CommentsPanelProps) => {
  const [message, setMessage] = useState('')
  const [touched, setTouched] = useState(false)

  const error = message.trim().length < 10 ? 'Enter at least 10 characters.' : ''
  const showError = touched && Boolean(error)

  const handleSubmit = async () => {
    setTouched(true)
    if (error) return
    await onAddComment(message.trim())
    setMessage('')
    setTouched(false)
  }

  return (
    <section className="comment-panel" aria-labelledby="comments-heading">
      <div className="section-header">
        <div>
          <h2 id="comments-heading">Review comments</h2>
          <p className="section-subtitle">Add notes for cross-team visibility.</p>
        </div>
      </div>

      <div className="comment-list">
        {comments.length === 0 ? (
          <p className="muted">No comments recorded yet.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div>
                <p className="comment-author">{comment.author}</p>
                <p className="comment-time">{formatDateTime(comment.createdAt)}</p>
              </div>
              <p className="comment-message">{comment.message}</p>
            </div>
          ))
        )}
      </div>

      <div className="comment-form">
        <label htmlFor="comment-input">Add comment</label>
        <textarea
          id="comment-input"
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Document compliance notes or outstanding items"
          aria-invalid={showError}
          aria-describedby={showError ? 'comment-error' : 'comment-hint'}
          disabled={!canComment || isSaving}
        />
        {showError ? (
          <p id="comment-error" className="field-error" role="alert">
            {error}
          </p>
        ) : (
          <p id="comment-hint" className="field-hint">
            Comments are stored in the audit record.
          </p>
        )}
        {!canComment ? <p className="hint">Read-only role cannot add comments.</p> : null}
        <button type="button" className="button secondary" onClick={handleSubmit} disabled={!canComment || isSaving}>
          Add comment
        </button>
      </div>
    </section>
  )
}
