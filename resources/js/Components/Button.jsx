import React from 'react';

const Button = ({
    children,
    type = 'button',
    variant = 'primary',
    onClick,
    disabled = false,
    className = '',
    icon: Icon, // Menerima komponen icon sebagai props
}) => {

    // Variant warna button yang rapi
    const variants = {
        primary: "bg-blue-600 hover:bg-blue-700 text-white",
        warning: "bg-[#ee7711] hover:bg-orange-600 text-white shadow-lg shadow-orange-600/20",
        danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20",
        dark: "bg-[#031225] border border-slate-800 hover:bg-slate-800 text-white",
        outline: "bg-transparent border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800",
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
                flex items-center justify-center gap-2
                w-full py-3 px-4 rounded-xl font-semibold text-sm
                transition-all duration-200 shadow-md
                active:scale-[0.98] disabled:opacity-50
                disabled:cursor-not-allowed
                ${variants[variant] || variants.primary}
                ${className}
            `}
        >
            {/* Render icon secara dinamis jika dikirim lewat props */}
            {Icon && <Icon size={18} className="shrink-0" />}

            <span>{children}</span>
        </button>
    );
};

export default Button;
