import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { ApiError } from '../api/client'
import type { IdeaInput } from '../types/idea'
import { todayISO } from '../utils/format'

const EMPTY_IDEA: IdeaInput = {
  authorRegistration: '',
  whatToImprove: '',
  currentProcess: '',
  howToImprove: '',
  expectedBenefit: '',
  registeredOn: '',
}

// Os quatro campos de texto da ficha, na mesma ordem do papel
const TEXT_FIELDS: { name: keyof IdeaInput; label: string; hint: string }[] = [
  { name: 'whatToImprove', label: 'O que pode ser melhorado', hint: 'O que pode ser melhorado na empresa.' },
  { name: 'currentProcess', label: 'Como é feito hoje', hint: 'Como o processo é feito atualmente.' },
  { name: 'howToImprove', label: 'Como pode ser melhorado', hint: 'Como a melhoria deve ser implementada.' },
  { name: 'expectedBenefit', label: 'Qual é o benefício', hint: 'O benefício esperado com a melhoria.' },
]

type FormErrors = Partial<Record<keyof IdeaInput, string>>

interface IdeaFormProps {
  initialValues?: IdeaInput
  submitLabel: string
  onSubmit: (data: IdeaInput) => Promise<void>
  onCancel: () => void
}

// Usado tanto em "Nova ideia" quanto em "Editar ideia".
export function IdeaForm({ initialValues = EMPTY_IDEA, submitLabel, onSubmit, onCancel }: IdeaFormProps) {
  const [values, setValues] = useState<IdeaInput>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined })) // o erro some quando a pessoa corrige
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setGeneralError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      if (error instanceof ApiError && error.fields) setErrors(error.fields)
      setGeneralError(error instanceof Error ? error.message : 'Erro inesperado')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {generalError && (
        <p className="alert alert--error" role="alert">
          {generalError}
        </p>
      )}

      <div className="form__row">
        <Field
          id="authorRegistration"
          label="RE do autor"
          hint="Número de registro do colaborador."
          error={errors.authorRegistration}
        >
          <input
            id="authorRegistration"
            name="authorRegistration"
            inputMode="numeric"
            maxLength={10}
            value={values.authorRegistration}
            onChange={handleChange}
            aria-invalid={Boolean(errors.authorRegistration)}
          />
        </Field>

        <Field
          id="registeredOn"
          label="Data de registro da ideia"
          hint="Data em que a ficha foi preenchida."
          error={errors.registeredOn}
        >
          <input
            id="registeredOn"
            name="registeredOn"
            type="date"
            max={todayISO()}
            value={values.registeredOn}
            onChange={handleChange}
            aria-invalid={Boolean(errors.registeredOn)}
          />
        </Field>
      </div>

      {TEXT_FIELDS.map(({ name, label, hint }) => (
        <Field key={name} id={name} label={label} hint={hint} error={errors[name]}>
          <textarea
            id={name}
            name={name}
            rows={4}
            maxLength={2000}
            value={values[name]}
            onChange={handleChange}
            aria-invalid={Boolean(errors[name])}
          />
        </Field>
      ))}

      <div className="form__actions">
        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Salvando...' : submitLabel}
        </button>
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  )
}

interface FieldProps {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}

function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className={`field${error ? ' field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {hint && <small className="field__hint">{hint}</small>}
      {children}
      {error && <span className="field__error">{error}</span>}
    </div>
  )
}
