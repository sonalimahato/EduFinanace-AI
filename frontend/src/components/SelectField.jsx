export default function SelectField({ label, id, options, placeholder = "Choose one", className = "", ...props }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-ink">{label}</label>
      <select id={id} className="form-control" {...props}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option value={option.value ?? option} key={option.value ?? option}>{option.label ?? option}</option>)}
      </select>
    </div>
  );
}
