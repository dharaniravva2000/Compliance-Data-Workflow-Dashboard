import { useMemo, useState } from 'react'
import type { Case, RiskLevel } from '../../types'

export type CaseFormValues = Pick<
  Case,
  | 'clientName'
  | 'clientEmail'
  | 'clientPhone'
  | 'clientType'
  | 'registrationNumber'
  | 'dateOfBirth'
  | 'jurisdiction'
  | 'sourceOfFunds'
  | 'pepStatus'
  | 'enhancedDueDiligence'
  | 'eddNotes'
  | 'reviewNotes'
  | 'riskLevel'
>

type CaseFormProps = {
  caseData: Case
  onSaveDraft: (values: CaseFormValues) => Promise<void>
  onSubmit: (values: CaseFormValues) => Promise<void>
  isSaving: boolean
  canEdit: boolean
}

type ValidationErrors = Partial<Record<keyof CaseFormValues, string>>

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const phonePattern = /^[+]?[-()\d\s]{7,}$/
const registrationPattern = /^[A-Z0-9-]{6,}$/

const buildFormValues = (caseData: Case): CaseFormValues => ({
  clientName: caseData.clientName,
  clientEmail: caseData.clientEmail,
  clientPhone: caseData.clientPhone,
  clientType: caseData.clientType,
  registrationNumber: caseData.registrationNumber || '',
  dateOfBirth: caseData.dateOfBirth || '',
  jurisdiction: caseData.jurisdiction,
  sourceOfFunds: caseData.sourceOfFunds,
  pepStatus: caseData.pepStatus,
  enhancedDueDiligence: caseData.enhancedDueDiligence,
  eddNotes: caseData.eddNotes || '',
  reviewNotes: caseData.reviewNotes,
  riskLevel: caseData.riskLevel,
})

const validateForm = (values: CaseFormValues): ValidationErrors => {
  const errors: ValidationErrors = {}

  if (!values.clientName.trim()) {
    errors.clientName = 'Client name is required.'
  }

  if (!values.clientEmail.trim()) {
    errors.clientEmail = 'Primary email is required.'
  } else if (!emailPattern.test(values.clientEmail)) {
    errors.clientEmail = 'Enter a valid email address.'
  }

  if (values.clientPhone && !phonePattern.test(values.clientPhone)) {
    errors.clientPhone = 'Enter a valid phone number.'
  }

  if (values.clientType === 'Business') {
    if (!values.registrationNumber.trim()) {
      errors.registrationNumber = 'Registration number is required for businesses.'
    } else if (!registrationPattern.test(values.registrationNumber)) {
      errors.registrationNumber = 'Use 6+ characters (A-Z, 0-9, or hyphen).'
    }
  }

  if (values.clientType === 'Individual' && !values.dateOfBirth.trim()) {
    errors.dateOfBirth = 'Date of birth is required for individuals.'
  }

  if (!values.jurisdiction.trim()) {
    errors.jurisdiction = 'Jurisdiction is required.'
  }

  if (!values.sourceOfFunds.trim()) {
    errors.sourceOfFunds = 'Source of funds is required.'
  }

  if (!values.pepStatus) {
    errors.pepStatus = 'Select a PEP screening result.'
  }

  if (!values.riskLevel) {
    errors.riskLevel = 'Select a risk level.'
  }

  if (values.riskLevel === 'High' && !values.enhancedDueDiligence) {
    errors.enhancedDueDiligence = 'High risk cases require enhanced due diligence.'
  }

  if (values.pepStatus === 'Yes' && !values.enhancedDueDiligence) {
    errors.enhancedDueDiligence = 'PEP matches require enhanced due diligence.'
  }

  if (values.enhancedDueDiligence && values.eddNotes.trim().length < 20) {
    errors.eddNotes = 'Provide at least 20 characters of EDD notes.'
  }

  if (values.riskLevel === 'High' && values.reviewNotes.trim().length < 15) {
    errors.reviewNotes = 'High risk cases need detailed review notes.'
  } else if (!values.reviewNotes.trim()) {
    errors.reviewNotes = 'Review notes are required.'
  }

  return errors
}

export const CaseForm = ({ caseData, onSaveDraft, onSubmit, isSaving, canEdit }: CaseFormProps) => {
  const [values, setValues] = useState<CaseFormValues>(() => buildFormValues(caseData))
  const [touched, setTouched] = useState<Partial<Record<keyof CaseFormValues, boolean>>>({})
  const [submitAttempted, setSubmitAttempted] = useState(false)

  const errors = useMemo(() => validateForm(values), [values])
  const isValid = Object.keys(errors).length === 0

  const markTouched = (field: keyof CaseFormValues) =>
    setTouched((prev) => ({ ...prev, [field]: true }))

  const shouldShowError = (field: keyof CaseFormValues) =>
    Boolean(errors[field] && (touched[field] || submitAttempted))

  const updateField = <K extends keyof CaseFormValues>(field: K, value: CaseFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  const handleSaveDraft = async () => {
    if (!canEdit) return
    await onSaveDraft(values)
  }

  const handleSubmit = async () => {
    if (!canEdit) return
    setSubmitAttempted(true)
    if (!isValid) return
    await onSubmit(values)
  }

  return (
    <section className="case-form" aria-labelledby="case-form-heading">
      <div className="section-header">
        <div>
          <h2 id="case-form-heading">Case details</h2>
          <p className="section-subtitle">Update client data before finalizing compliance.</p>
        </div>
      </div>

      <form>
        <fieldset disabled={!canEdit || isSaving}>
          <legend>Client information</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="client-name">Client name</label>
              <input
                id="client-name"
                type="text"
                value={values.clientName}
                onChange={(event) => updateField('clientName', event.target.value)}
                onBlur={() => markTouched('clientName')}
                aria-invalid={shouldShowError('clientName')}
                aria-describedby={shouldShowError('clientName') ? 'client-name-error' : undefined}
                required
              />
              {shouldShowError('clientName') ? (
                <p id="client-name-error" className="field-error" role="alert">
                  {errors.clientName}
                </p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="client-email">Primary email</label>
              <input
                id="client-email"
                type="email"
                value={values.clientEmail}
                onChange={(event) => updateField('clientEmail', event.target.value)}
                onBlur={() => markTouched('clientEmail')}
                aria-invalid={shouldShowError('clientEmail')}
                aria-describedby={shouldShowError('clientEmail') ? 'client-email-error' : undefined}
                required
              />
              {shouldShowError('clientEmail') ? (
                <p id="client-email-error" className="field-error" role="alert">
                  {errors.clientEmail}
                </p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="client-phone">Primary phone</label>
              <input
                id="client-phone"
                type="tel"
                value={values.clientPhone}
                onChange={(event) => updateField('clientPhone', event.target.value)}
                onBlur={() => markTouched('clientPhone')}
                aria-invalid={shouldShowError('clientPhone')}
                aria-describedby={shouldShowError('clientPhone') ? 'client-phone-error' : undefined}
              />
              {shouldShowError('clientPhone') ? (
                <p id="client-phone-error" className="field-error" role="alert">
                  {errors.clientPhone}
                </p>
              ) : (
                <p className="field-hint">Include country code for audit logs.</p>
              )}
            </div>
            <div className="field">
              <label htmlFor="client-type">Client type</label>
              <select
                id="client-type"
                value={values.clientType}
                onChange={(event) => updateField('clientType', event.target.value as CaseFormValues['clientType'])}
                onBlur={() => markTouched('clientType')}
              >
                <option value="Individual">Individual</option>
                <option value="Business">Business</option>
              </select>
            </div>
            {values.clientType === 'Business' ? (
              <div className="field">
                <label htmlFor="registration-number">Registration number</label>
                <input
                  id="registration-number"
                  type="text"
                  value={values.registrationNumber}
                  onChange={(event) => updateField('registrationNumber', event.target.value.toUpperCase())}
                  onBlur={() => markTouched('registrationNumber')}
                  aria-invalid={shouldShowError('registrationNumber')}
                  aria-describedby={shouldShowError('registrationNumber') ? 'registration-error' : undefined}
                  required
                />
                {shouldShowError('registrationNumber') ? (
                  <p id="registration-error" className="field-error" role="alert">
                    {errors.registrationNumber}
                  </p>
                ) : (
                  <p className="field-hint">Format: REG-####</p>
                )}
              </div>
            ) : (
              <div className="field">
                <label htmlFor="date-of-birth">Date of birth</label>
                <input
                  id="date-of-birth"
                  type="date"
                  value={values.dateOfBirth}
                  onChange={(event) => updateField('dateOfBirth', event.target.value)}
                  onBlur={() => markTouched('dateOfBirth')}
                  aria-invalid={shouldShowError('dateOfBirth')}
                  aria-describedby={shouldShowError('dateOfBirth') ? 'dob-error' : undefined}
                  required
                />
                {shouldShowError('dateOfBirth') ? (
                  <p id="dob-error" className="field-error" role="alert">
                    {errors.dateOfBirth}
                  </p>
                ) : null}
              </div>
            )}
            <div className="field">
              <label htmlFor="jurisdiction">Jurisdiction</label>
              <input
                id="jurisdiction"
                type="text"
                value={values.jurisdiction}
                onChange={(event) => updateField('jurisdiction', event.target.value)}
                onBlur={() => markTouched('jurisdiction')}
                aria-invalid={shouldShowError('jurisdiction')}
                aria-describedby={shouldShowError('jurisdiction') ? 'jurisdiction-error' : undefined}
                required
              />
              {shouldShowError('jurisdiction') ? (
                <p id="jurisdiction-error" className="field-error" role="alert">
                  {errors.jurisdiction}
                </p>
              ) : null}
            </div>
          </div>
        </fieldset>

        <fieldset disabled={!canEdit || isSaving}>
          <legend>Risk signals</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="risk-level">Risk level</label>
              <select
                id="risk-level"
                value={values.riskLevel}
                onChange={(event) => updateField('riskLevel', event.target.value as RiskLevel)}
                onBlur={() => markTouched('riskLevel')}
                aria-invalid={shouldShowError('riskLevel')}
                aria-describedby={shouldShowError('riskLevel') ? 'risk-level-error' : undefined}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
              {shouldShowError('riskLevel') ? (
                <p id="risk-level-error" className="field-error" role="alert">
                  {errors.riskLevel}
                </p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="pep-status">PEP screening result</label>
              <select
                id="pep-status"
                value={values.pepStatus}
                onChange={(event) => updateField('pepStatus', event.target.value as CaseFormValues['pepStatus'])}
                onBlur={() => markTouched('pepStatus')}
                aria-invalid={shouldShowError('pepStatus')}
                aria-describedby={shouldShowError('pepStatus') ? 'pep-status-error' : undefined}
                required
              >
                <option value="No">No match</option>
                <option value="Yes">Possible match</option>
              </select>
              {shouldShowError('pepStatus') ? (
                <p id="pep-status-error" className="field-error" role="alert">
                  {errors.pepStatus}
                </p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="source-of-funds">Source of funds</label>
              <input
                id="source-of-funds"
                type="text"
                value={values.sourceOfFunds}
                onChange={(event) => updateField('sourceOfFunds', event.target.value)}
                onBlur={() => markTouched('sourceOfFunds')}
                aria-invalid={shouldShowError('sourceOfFunds')}
                aria-describedby={shouldShowError('sourceOfFunds') ? 'source-of-funds-error' : undefined}
                required
              />
              {shouldShowError('sourceOfFunds') ? (
                <p id="source-of-funds-error" className="field-error" role="alert">
                  {errors.sourceOfFunds}
                </p>
              ) : null}
            </div>
            <div className="field checkbox-field">
              <label htmlFor="edd-required">
                <input
                  id="edd-required"
                  type="checkbox"
                  checked={values.enhancedDueDiligence}
                  onChange={(event) => updateField('enhancedDueDiligence', event.target.checked)}
                  onBlur={() => markTouched('enhancedDueDiligence')}
                  aria-invalid={shouldShowError('enhancedDueDiligence')}
                  aria-describedby={shouldShowError('enhancedDueDiligence') ? 'edd-required-error' : undefined}
                />
                Enhanced due diligence required
              </label>
              {shouldShowError('enhancedDueDiligence') ? (
                <p id="edd-required-error" className="field-error" role="alert">
                  {errors.enhancedDueDiligence}
                </p>
              ) : (
                <p className="field-hint">Required when risk is high or PEP match exists.</p>
              )}
            </div>
            <div className="field">
              <label htmlFor="edd-notes">EDD notes</label>
              <textarea
                id="edd-notes"
                rows={4}
                value={values.eddNotes}
                onChange={(event) => updateField('eddNotes', event.target.value)}
                onBlur={() => markTouched('eddNotes')}
                aria-invalid={shouldShowError('eddNotes')}
                aria-describedby={shouldShowError('eddNotes') ? 'edd-notes-error' : undefined}
              />
              {shouldShowError('eddNotes') ? (
                <p id="edd-notes-error" className="field-error" role="alert">
                  {errors.eddNotes}
                </p>
              ) : (
                <p className="field-hint">Summarize the steps taken during EDD.</p>
              )}
            </div>
            <div className="field full-width">
              <label htmlFor="review-notes">Review notes</label>
              <textarea
                id="review-notes"
                rows={4}
                value={values.reviewNotes}
                onChange={(event) => updateField('reviewNotes', event.target.value)}
                onBlur={() => markTouched('reviewNotes')}
                aria-invalid={shouldShowError('reviewNotes')}
                aria-describedby={shouldShowError('reviewNotes') ? 'review-notes-error' : undefined}
                required
              />
              {shouldShowError('reviewNotes') ? (
                <p id="review-notes-error" className="field-error" role="alert">
                  {errors.reviewNotes}
                </p>
              ) : (
                <p className="field-hint">Use complete sentences for audit readiness.</p>
              )}
            </div>
          </div>
        </fieldset>

        <div className="form-actions">
          {!canEdit ? <p className="hint">Read-only role cannot edit case details.</p> : null}
          <button
            type="button"
            className="button secondary"
            onClick={handleSaveDraft}
            disabled={!canEdit || isSaving}
          >
            Save as draft
          </button>
          <button
            type="button"
            className="button primary"
            onClick={handleSubmit}
            disabled={!canEdit || !isValid || isSaving}
          >
            Submit for approval
          </button>
        </div>
      </form>
    </section>
  )
}
