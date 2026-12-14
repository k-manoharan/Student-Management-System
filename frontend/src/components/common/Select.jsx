import { forwardRef } from 'react';

const Select = forwardRef(function Select(
  { label, options = [], placeholder = 'Select an option', error, helper, required, id, className = '', ...props },
  ref
) {
  const selectId = id || props.name;
  return (
    <div className={`form-group ${className}`.trim()}>
      {label && (
        <label htmlFor={selectId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={`form-select ${error ? 'has-error' : ''}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="form-error">{error}</span>}
      {!error && helper && <span className="form-helper">{helper}</span>}
    </div>
  );
});

export default Select;
