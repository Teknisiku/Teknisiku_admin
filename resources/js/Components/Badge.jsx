import React from "react";

const Badge = ({ children, variant = "primary", icon: Icon }) => {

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
            title={children}
            className={`
                inline-flex items-center gap-1.5
                px-3 py-1
                rounded-full
                text-[10px]
                font-black
                uppercase
                tracking-wider
                cursor-help
                ${variants[variant]}
            `}
        >
            {Icon && <Icon size={10} className="shrink-0" />}
            <span className="truncate max-w-[80px] block">
                {children}
            </span>
        </span>
    );
};

export default Badge;