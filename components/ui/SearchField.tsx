import { TbSearch } from "react-icons/tb";

interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

/** Field that filters what is on the page. */
export default function SearchField({
  label,
  value,
  onChange,
  className = "max-w-[320px] flex-[1_1_220px]",
}: SearchFieldProps) {
  return (
    <div className={`ic-search ${className}`}>
      <TbSearch size={20} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="ic-input"
      />
    </div>
  );
}
