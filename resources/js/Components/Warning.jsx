import React from "react";
import { AlertTriangle } from "lucide-react";

export default function Warning({ message, className = "" }) {
    return (
        <div className={`flex items-start md:items-center gap-3 p-4 border rounded-xl bg-orange-500/10 border-orange-500/20 ${className}`}>
            {/* Ikon Peringatan */}
            <AlertTriangle className="text-orange-500 shrink-0 mt-0.5 md:mt-0" size={20} />
            
            {/* Teks Pesan */}
            <p className="text-orange-400 text-sm font-medium">
                {message}
            </p>
        </div>
    );
}