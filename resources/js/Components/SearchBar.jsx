import React from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({
    value,
    onChange,
    placeholder = 'Search...',
}) => {
    // Function untuk clear input
    const handleClear = () => {
        onChange('');
    };

    return (
        <div className="relative w-full">
            {/* Icon Search */}
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search size={18} className="text-gray-400" />
            </div>

            {/* Input */}
            <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="
                    w-full
                    py-3
                    pl-11
                    pr-10
                    text-sm
                    text-white
                    bg-[#031225]
                    border
                    border-slate-800
                    rounded-xl
                    placeholder:text-slate-500
                    focus:outline-none
                    focus:border-[#ee7711]
                    focus:ring-1
                    focus:ring-[#ee7711]
                    transition-all
                    duration-200
                "
            />

            {/* Clear Button */}
            {value && (
                <button
                    type="button"
                    onClick={handleClear}
                    className="
                        absolute
                        inset-y-0
                        right-0
                        flex
                        items-center
                        pr-3
                        text-gray-400
                        hover:text-gray-600
                        transition
                    "
                >
                    <X size={18} />
                </button>
            )}
        </div>
    );
};

export default SearchBar;