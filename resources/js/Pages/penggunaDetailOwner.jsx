import React from "react";
import { Link, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";

export default function PenggunaDetailOwner({ owner, error }) {
    // Field sesuai Scramble
    const nama = owner?.nama ?? "-";
    const email = owner?.email ?? "-";
    const no_telp = owner?.no_telp ?? "-";
    const is_verified = owner?.is_verified ?? false;
    const gambar_profile = owner?.gambar_profile ?? null;
    const role = owner?.role ?? "owner";
    const initial = nama.charAt(0).toUpperCase();

    // Daftar cabang yang dikelola — dikirim dari controller sebagai cabang_list
    const cabangList = owner?.cabang_list ?? [];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    {/* HEADER + TOMBOL KEMBALI */}
                    <div className="flex items-center gap-4 mb-8">
                        <button
                            onClick={() =>
                                router.visit("/admin/pengguna/owner")
                            }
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
                                Detail Owner
                            </h2>
                            <p className="text-slate-400 text-xs mt-1">
                                Informasi lengkap dan cabang yang dikelola oleh
                                mitra.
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
                            {/* ── KOLOM KIRI ── */}
                            <div className="lg:col-span-1 space-y-6">
                                {/* Card Profil */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-6 flex flex-col items-center text-center">
                                    {gambar_profile ? (
                                        <img
                                            src={gambar_profile}
                                            alt={nama}
                                            className="w-20 h-20 rounded-full object-cover border-2 border-[#ee7711]/30 mb-4"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center text-2xl text-white font-black mb-4 border-2 border-slate-600">
                                            {initial}
                                        </div>
                                    )}

                                    <p className="text-white font-black text-lg tracking-wide">
                                        {nama}
                                    </p>
                                    <p className="text-slate-500 text-xs mt-1">
                                        {email}
                                    </p>

                                    {/* Badge Role */}
                                    <span className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                        {role}
                                    </span>

                                    {/* Status Verifikasi */}
                                    <div
                                        className={`mt-3 flex items-center gap-2 ${is_verified ? "text-[#00e676]" : "text-yellow-400"}`}
                                    >
                                        <div
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                is_verified
                                                    ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                    : "bg-yellow-400"
                                            }`}
                                        ></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                            {is_verified
                                                ? "VERIFIED"
                                                : "PENDING"}
                                        </span>
                                    </div>
                                </div>

                                {/* Card Kontak */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
                                        Informasi Kontak
                                    </h3>
                                    <div className="space-y-3">
                                        {/* Email */}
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
                                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                                    />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                    Email
                                                </p>
                                                <p className="text-white text-xs font-bold mt-0.5 break-all">
                                                    {email}
                                                </p>
                                            </div>
                                        </div>
                                        {/* Telepon */}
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
                                                    {no_telp}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── KOLOM KANAN ── */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Card Daftar Cabang */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                            Cabang yang Dikelola
                                        </h3>
                                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                                            {cabangList.length} Cabang
                                        </span>
                                    </div>

                                    {cabangList.map((cabang, index) => (
                                        <div
                                            key={cabang.id ?? index}
                                            className="bg-[#041833] border border-slate-800 rounded-xl p-4 my-4 hover:border-slate-700 transition-colors"
                                        >
                                            <div className="flex flex-col sm:flex-row gap-4 ">
                                                {/* ── CONTAINER GAMBAR CABANG ── */}
                                                <div className="w-full sm:w-32 h-24 shrink-0 rounded-lg overflow-hidden border border-slate-700/50 bg-slate-900 shadow-inner">
                                                    {cabang.gambar ? (
                                                        <img
                                                            src={
                                                                cabang.gambar
                                                            }
                                                            alt={
                                                                cabang.nama_cabang
                                                            }
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/30">
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="w-8 h-8 text-slate-700"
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
                                                                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                                                                />
                                                            </svg>
                                                            <span className="text-[7px] text-slate-600 font-black uppercase mt-1">
                                                                No Image
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* ── DETAIL INFORMASI (KANAN) ── */}
                                                <div className="flex-1">
                                                    <div className="grid grid-cols-2 gap-3">
                                                        {/* Nama Cabang */}
                                                        <div>
                                                            <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                                Nama Cabang
                                                            </p>
                                                            <p className="text-white text-sm font-bold mt-1">
                                                                {cabang.nama_cabang ??
                                                                    cabang.nama ??
                                                                    "—"}
                                                            </p>
                                                        </div>
                                                        {/* Telepon */}
                                                        <div>
                                                            <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                                Telepon
                                                            </p>
                                                            <p className="text-slate-300 text-xs font-bold mt-1">
                                                                {cabang.no_telp_cabang ??
                                                                    "—"}
                                                            </p>
                                                        </div>
                                                        {/* Alamat */}
                                                        {cabang.alamat_lengkap && (
                                                            <div className="col-span-2">
                                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">
                                                                    Alamat
                                                                </p>
                                                                <p className="text-slate-400 text-xs mt-1 leading-relaxed line-clamp-2">
                                                                    {
                                                                        cabang.alamat_lengkap
                                                                    }
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Tombol ke manajemen toko */}

                                                </div>
                                            </div>
                                        </div>
                                    ))}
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
