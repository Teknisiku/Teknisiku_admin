import React from "react";
import { Link, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";

export default function PenggunaPerangkat({ devices, userId, error }) {
    // Variabel url dari usePage() dihapus karena tidak digunakan di dalam komponen ini.

    // Pastikan data berupa array, berikan fallback array kosong jika null/undefined
    const displayDevices = devices ?? [];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    {/* HEADER */}
                    <div className="flex items-center gap-4 mb-8">
                        {/* Tombol Kembali menggunakan router.visit */}
                        <button
                            onClick={() => router.visit("/admin/pengguna/user")}
                            className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-slate-400 hover:text-white"
                            title="Kembali ke Daftar Pengguna"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        <div>
                            <h2 className="text-white text-2xl font-black tracking-tight">
                                Detail Perangkat Pengguna
                            </h2>
                            <p className="text-slate-400 text-xs mt-1">
                                Daftar perangkat yang terdaftar atas nama pengguna ini.
                            </p>
                        </div>
                    </div>

                    {/* ERROR STATE DARI BACKEND */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
                            </svg>
                            <p className="text-red-400 text-sm font-bold">{error}</p>
                        </div>
                    )}

                    {/* EMPTY STATE (JIKA DATA KOSONG NAMUN TIDAK ERROR) */}
                    {!error && displayDevices.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <p className="text-white font-black text-base">Belum Ada Perangkat</p>
                            <p className="text-slate-500 text-xs mt-1">
                                Pengguna ini belum memiliki perangkat yang terdaftar di database.
                            </p>
                        </div>
                    )}

                    {/* GRID PERANGKAT */}
                    {!error && displayDevices.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {displayDevices.map((device, index) => {
                                // Fallback penamaan ID perangkat unik dari Supabase
                                const deviceKey = device.id_perangkat ?? device.id ?? `device-${index}`;
                                const statusPerangkat = device.status ?? "Aktif";
                                const imageUrl = device.foto_perangkat ?? device.image_url;

                                return (
                                    <div
                                        key={deviceKey}
                                        className="bg-[#031225] border border-slate-800 rounded-xl overflow-hidden shadow-xl hover:border-slate-600 transition-colors"
                                    >
                                        {/* Foto Perangkat */}
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={device.nama ?? device.nama_perangkat ?? "Foto Perangkat"}
                                                className="w-full h-40 object-cover bg-slate-800/50"
                                                // REVISI: Mencegah icon gambar rusak muncul jika link gambar gagal diload (404/broken)
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-40 bg-slate-800/50 flex items-center justify-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}

                                        {/* Info Perangkat */}
                                        <div className="p-4 space-y-3">
                                            {/* Nama & Status */}
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-white font-black text-sm tracking-wide leading-tight">
                                                    {device.nama ?? device.nama_perangkat ?? "Perangkat Tanpa Nama"}
                                                </p>
                                                <span className={`shrink-0 text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full border ${
                                                    statusPerangkat.toLowerCase() === "aktif"
                                                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                                                        : statusPerangkat.toLowerCase() === "rusak"
                                                        ? "bg-red-500/10 text-red-400 border-red-500/20"
                                                        : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                                }`}>
                                                    {statusPerangkat}
                                                </span>
                                            </div>

                                            {/* Merk & Model */}
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                    {device.merk ?? device.brand ?? "—"}
                                                </span>
                                                <span className="text-slate-700">·</span>
                                                <span className="text-[10px] text-slate-400">
                                                    {device.model ?? device.tipe ?? "—"}
                                                </span>
                                            </div>

                                            {/* Deskripsi */}
                                            {(device.deskripsi ?? device.description) && (
                                                <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-2">
                                                    {device.deskripsi ?? device.description}
                                                </p>
                                            )}

                                            {/* Divider & Serial Number */}
                                            <div className="border-t border-slate-800/80 pt-3 mt-1">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">
                                                        Serial Number
                                                    </span>
                                                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                                                        {device.serial_number ?? device.sn ?? device.no_serial ?? "-"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* FOOTER */}
                <div className="mt-12 text-center pb-4">
                    <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                        © 2026 TEKNISIKU - ALL RIGHTS RESERVED
                    </p>
                </div>
            </main>
        </div>
    );
}