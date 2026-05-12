import React from 'react';
import { Head } from '@inertiajs/react';

export default function Dashboard({ auth }) {
    return (
        <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 font-sans">
            <Head title="Dashboard Simpel" />

            <div className="w-full max-w-md bg-slate-800/50 backdrop-blur-md p-8 rounded-3xl border border-slate-700 shadow-2xl text-center">
                {/* Header Simpel */}
                <h1 className="text-2xl font-black text-orange-500 mb-2">
                    TeknisiKu<span className="text-white">.</span>
                </h1>

                <p className="text-slate-400 text-sm mb-8">
                    Halo, <span className="text-white font-semibold">{auth?.user?.name || 'Riko'}</span>.
                    Anda sedang berada di halaman dashboard.
                </p>

                {/* Menu Navigasi Simpel */}
                <div className="space-y-3">
                    <button className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-orange-600/20">
                        Monitoring Order
                    </button>
                    <button className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl font-medium transition-all">
                        Keluar Sistem
                    </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-700">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                        Status: Server Online
                    </p>
                </div>
            </div>
        </div>
    );
}
