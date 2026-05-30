import React from "react";

const Badge = ({ children, variant = "primary" }) => {

    const variants = {
        primary:
            "bg-blue-500/10 text-blue-400 border border-blue-500/20",

        success:
            "bg-green-500/10 text-green-400 border border-green-500/20",

        warning:
            "bg-orange-500/10 text-orange-400 border border-orange-500/20",

        danger:
            "bg-red-500/10 text-red-400 border border-red-500/20",
    };

    return (
        <span
            className={`
                inline-flex items-center
                px-3 py-1
                rounded-full
                text-[10px]
                font-black
                uppercase
                tracking-wider
                ${variants[variant]}
            `}
        >
            {children}
        </span>
    );
};

export default Badge;