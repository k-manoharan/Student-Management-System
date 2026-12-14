import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, helper, required, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className={`form-group ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`form-input ${error ? 'has-error' : ''}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="form-error">{error}</span>}
      {!error && helper && <span className="form-helper">{helper}</span>}
    </div>
  );
});

export default Input;
