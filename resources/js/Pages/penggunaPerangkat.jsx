import React from "react";
import { router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";

export default function PenggunaPerangkat({
    devices,
    userId,
    targetUser,
    error,
}) {
    const displayDevices = devices ?? [];
    const initial = "U"; // Inisial default untuk User

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    {/* HEADER + TOMBOL KEMBALI */}
                    <div className="flex items-center gap-4 mb-8">
                        <button
                            onClick={() => router.visit("/admin/pengguna/user")}
                            className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-slate-400 hover:text-white shrink-0"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 19l-7-7 7-7"
                                />
                            </svg>
                        </button>
                        <div>
                            <h2 className="text-white text-2xl font-black tracking-tight">
                                Detail Perangkat Pengguna
                            </h2>
                            <p className="text-slate-400 text-xs mt-1">
                                Informasi lengkap dan daftar perangkat yang
                                dimiliki oleh pengguna.
                            </p>
                        </div>
                    </div>

                    {/* ERROR STATE */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-5 h-5 text-red-400 shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
                                />
                            </svg>
                            <p className="text-red-400 text-sm font-bold">
                                {error}
                            </p>
                        </div>
                    )}

                    {!error && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* ── KOLOM KIRI (PROFIL & KONTAK) ── */}
                            <div className="lg:col-span-1 space-y-6">
                                {/* Card Profil Utama */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-6 flex flex-col items-center text-center">
                                    {targetUser?.gambar_profile ? (
                                        <img
                                            src={targetUser.gambar_profile}
                                            alt={targetUser?.nama}
                                            className="w-20 h-20 rounded-full object-cover border-2 border-[#ee7711]/30 mb-4 shadow-xl"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center text-2xl text-white font-black mb-4 border-2 border-slate-600 shadow-xl">
                                            {targetUser?.nama
                                                ?.charAt(0)
                                                .toUpperCase() || "U"}
                                        </div>
                                    )}
                                    {/* <div className="w-12 h-1.5 rounded-full bg-[#ee7711] mb-3"></div> */}

                                    <p className="text-white font-black text-lg tracking-wide">
                                        {targetUser?.nama || "Nama Pengguna"}
                                    </p>
                                    <p className="text-slate-500 text-xs mt-1">
                                        ID: {userId || "-"}
                                    </p>

                                    <span className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                        PENGGUNA
                                    </span>

                                    <div className="mt-3 flex items-center gap-2 text-[#00e676]">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                            VERIFIED
                                        </span>
                                    </div>
                                </div>

                                {/* Card Informasi Kontak */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
                                        Informasi Akun
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="w-3.5 h-3.5 text-slate-400"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                    />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                    User ID
                                                </p>
                                                <p className="text-white text-xs font-bold mt-0.5 break-all">
                                                    {userId || "-"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="w-3.5 h-3.5 text-slate-400"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                                    />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                    No. Telepon
                                                </p>
                                                <p className="text-white text-xs font-bold mt-0.5">
                                                    {targetUser?.no_telepon ||
                                                        "-"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── KOLOM KANAN (DAFTAR PERANGKAT) ── */}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                            Perangkat yang Terdaftar
                                        </h3>
                                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                                            {displayDevices.length} Unit
                                        </span>
                                    </div>

                                    {displayDevices.length > 0 ? (
                                        <div className="space-y-3">
                                            {displayDevices.map(
                                                (device, index) => (
                                                    <div
                                                        key={device.id ?? index}
                                                        className="bg-[#041833] border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
                                                    >
                                                        <div className="flex flex-col md:flex-row gap-5">
                                                            {/* ── BAGIAN GAMBAR PERANGKAT ── */}
                                                            <div className="w-full md:w-40 h-24 shrink-0 rounded-lg overflow-hidden border border-slate-700/50 bg-slate-900">
                                                                {device.foto_perangkat ? (
                                                                    <img
                                                                        src={
                                                                            device.foto_perangkat
                                                                        }
                                                                        alt={
                                                                            device.nama
                                                                        }
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/50">
                                                                        <svg
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                            className="w-8 h-8 text-slate-600"
                                                                            fill="none"
                                                                            viewBox="0 0 24 24"
                                                                            stroke="currentColor"
                                                                        >
                                                                            <path
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round"
                                                                                strokeWidth={
                                                                                    1.5
                                                                                }
                                                                                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                                            />
                                                                        </svg>
                                                                        <span className="text-[8px] text-slate-500 font-black uppercase mt-1">
                                                                            No
                                                                            Image
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* ── BAGIAN DETAIL TEKS ── */}
                                                            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-3">
                                                                {/* Nama & Merk */}
                                                                <div>
                                                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                                        Nama
                                                                        Perangkat
                                                                    </p>
                                                                    <p className="text-white text-sm font-bold mt-1">
                                                                        {device.nama ??
                                                                            device.nama_perangkat ??
                                                                            "—"}
                                                                    </p>
                                                                    <p className="text-[9px] text-blue-400 font-bold uppercase mt-0.5">
                                                                        {device.merk ??
                                                                            "Generic"}
                                                                    </p>
                                                                </div>

                                                                {/* Serial Number */}
                                                                <div>
                                                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                                        Serial
                                                                        Number
                                                                    </p>
                                                                    <p className="text-slate-300 text-xs font-mono font-bold mt-1">
                                                                        {device.serial_number ??
                                                                            device.sn ??
                                                                            "—"}
                                                                    </p>
                                                                </div>

                                                                {/* Status */}
                                                                <div className="md:text-right">
                                                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                                        Status
                                                                    </p>
                                                                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[9px] font-black bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                                                                        {device.status ??
                                                                            "Aktif"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-14 text-center">
                                            <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center mb-4">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="w-6 h-6 text-slate-600"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={1.5}
                                                        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                    />
                                                </svg>
                                            </div>
                                            <p className="text-white font-black text-sm">
                                                Belum Ada Perangkat
                                            </p>
                                            <p className="text-slate-500 text-xs mt-1">
                                                Pengguna ini belum mendaftarkan
                                                perangkat apapun.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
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
