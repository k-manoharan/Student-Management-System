import { forwardRef } from 'react';

const Textarea = forwardRef(function Textarea(
  { label, error, helper, required, id, rows = 3, className = '', ...props },
  ref
) {
  const textareaId = id || props.name;
  return (
    <div className={`form-group ${className}`.trim()}>
      {label && (
        <label htmlFor={textareaId} className="form-label">
          {label}
          {required && <span className="form-required">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        className={`form-textarea ${error ? 'has-error' : ''}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
      {error && <span className="form-error">{error}</span>}
      {!error && helper && <span className="form-helper">{helper}</span>}
    </div>
  );
});

export default Textarea;
