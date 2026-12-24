// A row of buttons where one is chosen.
export default function Choice({ legend, name, options, value, onChange, disabled }) {
  return (
    <fieldset className="filter">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option}>
            <input type="radio" name={name} checked={value === option} disabled={disabled} onChange={() => onChange(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
