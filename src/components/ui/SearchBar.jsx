import { MdSearch } from "react-icons/md";

const SearchBar = ({ value, onChange, placeholder = "Search users, profiles, complaints, transactions..." }) => {
  return (
    <div className="relative">
      <MdSearch
        size={20}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          bg-white
          py-3
          pl-11
          pr-4
          text-sm
          shadow-sm
          focus:outline-none
          focus:ring-2
          focus:ring-red-200
        "
      />
    </div>
  );
};

export default SearchBar;