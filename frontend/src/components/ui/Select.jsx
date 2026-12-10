import { useId } from 'react'
import { cn } from '../../utils/cn.js'

export default function Select({ value, onChange, options: optionsProp, children, disabled = false, className = '', placeholder = '', label, error, id, ...props }) {
  const generatedId = useId()
  const fieldId = id || generatedId
  const rawValue = typeof value === 'object' && value !== null && 'target' in value ? value.target.value : value
  return <div className="form-group">
    {label && <label htmlFor={fieldId} className="form-label">{label}</label>}
    <select {...props} id={fieldId} value={rawValue ?? ''} onChange={onChange} disabled={disabled}
      aria-invalid={error ? true : undefined} aria-describedby={error ? fieldId + '-error' : undefined}
      className={cn('ui-select w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-body-sm text-slate-900 dark:bg-[#35261E] dark:text-slate-100 dark:border-white/10', error && 'border-red-400', className)}>
      {placeholder && !optionsProp?.some(option => String(option.value) === '') && <option value="">{placeholder}</option>}
      {optionsProp ? optionsProp.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>) : children}
    </select>
    {error && <p id={fieldId + '-error'} className="form-error">{error}</p>}
  </div>
}
