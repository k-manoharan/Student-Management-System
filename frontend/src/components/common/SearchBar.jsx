import { Search } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  ...props
}) {
  return (
    <div className={`search-bar ${className}`.trim()}>
      <Search size={16} className="search-bar-icon" aria-hidden="true" />
      <input
        type="search"
        className="form-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
}
