import type { WorkflowStep } from '../../types'

const steps: WorkflowStep[] = ['Review', 'Validate', 'Approve', 'Submit']

type WorkflowStepperProps = {
  currentStepIndex: number
  workflowCompleted: boolean
  onAdvance: () => void
  disabled?: boolean
}

export const WorkflowStepper = ({
  currentStepIndex,
  workflowCompleted,
  onAdvance,
  disabled = false,
}: WorkflowStepperProps) => {
  return (
    <section className="workflow" aria-labelledby="workflow-heading">
      <div className="section-header">
        <div>
          <h2 id="workflow-heading">Workflow progress</h2>
          <p className="section-subtitle">Follow the required review sequence.</p>
        </div>
      </div>
      <ol className="workflow-steps">
        {steps.map((step, index) => {
          const isComplete = workflowCompleted || index < currentStepIndex
          const isCurrent = !workflowCompleted && index === currentStepIndex
          const statusClass = isComplete ? 'is-complete' : isCurrent ? 'is-current' : 'is-locked'

          return (
            <li key={step} className={`workflow-step ${statusClass}`}>
              <div className="workflow-marker">
                <span className="workflow-number">{index + 1}</span>
              </div>
              <div>
                <p className="workflow-name" aria-current={isCurrent ? 'step' : undefined}>
                  {step}
                </p>
                <p className="workflow-meta">
                  {isComplete
                    ? 'Completed'
                    : isCurrent
                      ? 'In progress'
                      : 'Locked until prior step'}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
      <div className="workflow-actions">
        {workflowCompleted ? (
          <p className="workflow-complete" role="status">
            Workflow completed. Ready for submission.
          </p>
        ) : (
          <button type="button" className="button primary" onClick={onAdvance} disabled={disabled}>
            Mark step complete
          </button>
        )}
      </div>
    </section>
  )
}
