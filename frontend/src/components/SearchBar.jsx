import React, { useEffect, useState } from 'react';
import { Search, LoaderCircle, X } from 'lucide-react';

const SearchBar = ({
  value = '',
  onChange,
  onDebouncedChange,
  loading = false,
  placeholder = 'Search account number',
  debounceMs = 400,
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onDebouncedChange?.(localValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [debounceMs, localValue, onDebouncedChange]);

  const handleClear = () => {
    setLocalValue('');
    onChange?.('');
    onDebouncedChange?.('');
  };

  const handleChange = (event) => {
    const nextValue = event.target.value;
    setLocalValue(nextValue);
    onChange?.(nextValue);
  };

  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-24 text-sm text-slate-900 shadow-sm outline-none transition focus:border-[#0052CC] focus:ring-4 focus:ring-blue-100"
      />

      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
        {loading && <LoaderCircle className="animate-spin text-slate-400" size={16} />}
        {localValue && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;