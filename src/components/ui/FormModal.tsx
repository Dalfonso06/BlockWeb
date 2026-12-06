import type { FormEvent, ReactNode } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { IconComponent } from '@/icons'

export interface FormModalExtraButton {
  label: string
  onClick: () => void
  icon?: IconComponent
  variant?: 'primary' | 'secondary' | 'danger'
  disabled?: boolean
  hidden?: boolean
}

interface FormModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  onSubmit: () => void
  isSubmitting?: boolean
  submitError?: string | null
  submitLabel?: string
  extraButtons?: FormModalExtraButton[]
  children: ReactNode
}

export function FormModal({
  isOpen,
  onClose,
  title,
  onSubmit,
  isSubmitting = false,
  submitError = null,
  submitLabel = 'Save',
  extraButtons = [],
  children,
}: FormModalProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit}>
        {children}

        {submitError && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{submitError}</p>}

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          {extraButtons
            .filter((button) => !button.hidden)
            .map((button) => {
              const Icon = button.icon
              return (
                <Button
                  key={button.label}
                  type="button"
                  variant={button.variant ?? 'secondary'}
                  onClick={button.onClick}
                  disabled={isSubmitting || button.disabled}
                  className="inline-flex items-center gap-1.5"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {button.label}
                </Button>
              )
            })}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
