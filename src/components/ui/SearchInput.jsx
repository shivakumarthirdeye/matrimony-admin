import { MdSearch } from "react-icons/md";

const SearchInput = ({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  size = "md",
}) => {
  const sizeClass = size === "sm" ? "h-9 py-0" : "h-10 py-2";

  return (
    <div className="relative">
      <MdSearch
        size={20}
        className="
        absolute
        left-3
        top-1/2
        -translate-y-1/2
        text-gray-400
      "
      />

      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`
        w-full
        rounded-lg
        border
        ${sizeClass}
        pl-10
        pr-4
        ${className}
      `}
      />
    </div>
  );
};

export default SearchInput;
