// A labelled text box with a hint, or an error message in its place.
export default function Field({ id, name, label, hint, form, errors, change, lines, ...rest }) {
  const Box = lines ? 'textarea' : 'input';
  const error = errors[name];
  const box = `${id}-${name}`;
  return (
    <div className="field">
      <label htmlFor={box}>{label}</label>
      <Box id={box} rows={lines} value={form[name]} onChange={(e) => change(name, e.target.value)} autoComplete="off"
        aria-invalid={Boolean(error)} aria-describedby={error || hint ? `${box}-note` : undefined} {...rest} />
      {(error || hint) && <p id={`${box}-note`} className={error ? 'error' : 'hint'}>{error || hint}</p>}
    </div>
  );
}
