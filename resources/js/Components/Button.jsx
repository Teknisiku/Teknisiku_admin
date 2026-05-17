import React from 'react';

const Button = ({
    children,
    type = 'button',
    variant = 'primary',
    onClick,
    disabled = false,
    className = '',
}) => {

    // Variant warna button
    const variants = {
        primary: `
            bg-blue-600
            hover:bg-blue-700
            text-white
        `,
        
        warning: `
            bg-orange-500
            hover:bg-orange-600
            text-white
        `,

        danger: `
            bg-red-500
            hover:bg-red-600
            text-white
        `,

        dark: `
            bg-[#111827]
            hover:bg-[#1f2937]
            text-white
        `,
    };

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
                w-full
                py-3
                px-4
                rounded-xl
                font-semibold
                text-sm
                transition-all
                duration-200
                shadow-md
                active:scale-[0.98]
                disabled:opacity-50
                disabled:cursor-not-allowed
                ${variants[variant]}
                ${className}
            `}
        >
            {children}
        </button>
    );
};

export default Button;