type Option = {
  key: string;
  value: string;
  disabled?: boolean;
};

type SelectOptionProps =
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    options: Option[];
    placeholder?:string;
  };

export default function SelectOption({ options,placeholder, ...props }: SelectOptionProps) {
  return (
    <select {...props}>
      <option value="">{placeholder}</option>
      {options.map(opt => (
        <option
          key={opt.key}
          value={opt.key}
          disabled={opt.disabled}
        >
          {opt.value}
        </option>
      ))}
    </select>
  );
}
