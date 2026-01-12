import { useRef, useState, type ChangeEvent } from 'react'
import type { Attachment } from '../../types'
import { formatDateTime } from '../../utils/format'

type AttachmentsPanelProps = {
  attachments: Attachment[]
  isSaving: boolean
  canUpload: boolean
  onAddAttachment: (file: File) => Promise<void>
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(1)} MB`
}

export const AttachmentsPanel = ({
  attachments,
  isSaving,
  canUpload,
  onAddAttachment,
}: AttachmentsPanelProps) => {
  const [file, setFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]
    setFile(selected || null)
  }

  const handleUpload = async () => {
    if (!file) return
    await onAddAttachment(file)
    setFile(null)
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <section className="attachment-panel" aria-labelledby="attachments-heading">
      <div className="section-header">
        <div>
          <h2 id="attachments-heading">Evidence attachments</h2>
          <p className="section-subtitle">Upload supporting compliance evidence.</p>
        </div>
      </div>

      <div className="attachment-list">
        {attachments.length === 0 ? (
          <p className="muted">No evidence uploaded yet.</p>
        ) : (
          attachments.map((attachment) => (
            <div key={attachment.id} className="attachment-item">
              <div>
                <p className="attachment-name">{attachment.fileName}</p>
                <p className="attachment-meta">
                  {formatSize(attachment.size)} - {attachment.uploadedBy}
                </p>
              </div>
              <p className="attachment-time">{formatDateTime(attachment.uploadedAt)}</p>
            </div>
          ))
        )}
      </div>

      <div className="attachment-form">
        <label htmlFor="attachment-input">Attach evidence</label>
        <input
          id="attachment-input"
          type="file"
          onChange={handleFileChange}
          accept=".pdf,.png,.jpg,.jpeg"
          disabled={!canUpload || isSaving}
          ref={inputRef}
        />
        <p className="field-hint">Accepted formats: PDF, PNG, JPG.</p>
        {!canUpload ? <p className="hint">Read-only role cannot upload evidence.</p> : null}
        <button
          type="button"
          className="button secondary"
          onClick={handleUpload}
          disabled={!file || !canUpload || isSaving}
        >
          Upload evidence
        </button>
      </div>
    </section>
  )
}
