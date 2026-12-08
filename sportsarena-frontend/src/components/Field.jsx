
import { useId } from 'react';

export default function Field({
  label,
  error,
  hint,
  as = 'input',
  className = '',
  children,
  ...rest
}) {
  const id = useId();
  const describedBy = error
    ? `${id}-err`
    : hint
      ? `${id}-hint`
      : undefined;

  const controlProps = {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    ...rest,
  };

  return (
    <div className={`field ${error ? 'field-invalid' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>

      {as === 'input' ? (
        <input {...controlProps} />
      ) : (
        as === 'textarea' ? (
          <textarea {...controlProps}>{children}</textarea>
        ) : (
          <select {...controlProps}>{children}</select>
        )
      )}

      {error ? (
        <p className="field-error" id={`${id}-err`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
