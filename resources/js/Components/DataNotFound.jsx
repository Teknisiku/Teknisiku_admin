import React from "react";
import { Inbox } from "lucide-react";
import axios from "axios";
import Swal from "sweetalert2";

export default function DataNotFound({ message = "Data tidak ditemukan" }) {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 bg-[#031225] border border-slate-800 rounded-2xl p-8 text-center text-slate-500">
            {/* Lingkaran Background Ikon */}
            <div className="w-16 h-16 bg-slate-800/30 border border-slate-800 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                {/* Ikon Box Kosong */}
                <Inbox className="text-slate-500 animate-pulse" size={28} />
            </div>

            {/* Teks Deskripsi */}
            <p className="text-slate-400 text-sm font-medium tracking-wide">
                {message}
            </p>
        </div>
    );
}
