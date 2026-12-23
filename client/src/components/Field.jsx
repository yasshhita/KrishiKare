import { useId } from 'react';

// A label, an input and its error message. "as" switches to a select or textarea.
export default function Field({ label, hint, error, as: Tag = 'input', children, ...rest }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} {...rest}>
        {children}
      </Tag>
      {note && <p id={`${id}-note`} className={error ? 'field-error' : 'field-hint'}>{note}</p>}
    </div>
  );
}
