import React from "react";
import { router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";

// ── Helper Kartu Dokumen ──────────────────────────────────────────────────────
function DocCard({ label, url, colorClass, borderClass, bgClass, iconPath }) {
    return (
        <div className={`rounded-xl border p-5 flex flex-col items-center gap-3 ${
            url ? `${borderClass} ${bgClass}` : "border-slate-800 bg-slate-800/20"
        }`}>
            {/* Icon */}
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                url ? bgClass : "bg-slate-800"
            }`}>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`w-6 h-6 ${url ? colorClass : "text-slate-600"}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={iconPath} />
                </svg>
            </div>

            {/* Label & Status */}
            <div className="text-center">
                <p className={`text-[11px] font-black uppercase tracking-widest ${
                    url ? colorClass : "text-slate-600"
                }`}>
                    {label}
                </p>
                <p className={`text-[10px] mt-0.5 ${url ? "text-slate-400" : "text-slate-700"}`}>
                    {url ? "Tersedia" : "Belum diupload"}
                </p>
            </div>

            {/* Tombol */}
            {url ? (
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-[10px] font-black uppercase tracking-widest ${colorClass} border ${borderClass} px-3 py-1.5 rounded-lg transition-colors hover:opacity-75`}
                >
                    Lihat File
                </a>
            ) : (
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 border border-slate-800 px-3 py-1.5 rounded-lg">
                    Tidak Ada
                </span>
            )}
        </div>
    );
}

// ── Halaman Utama ─────────────────────────────────────────────────────────────
export default function PenggunaDetailTeknisi({ teknisi, error }) {
    const nama           = teknisi?.nama           ?? "-";
    const email          = teknisi?.email          ?? "-";
    const no_telp        = teknisi?.no_telp        ?? "-";
    const is_verified    = teknisi?.is_verified    ?? false;
    const gambar_profile = teknisi?.gambar_profile ?? null;
    const role           = teknisi?.role           ?? "teknisi";
    const deskripsi      = teknisi?.deskripsi      ?? "-";

    const ijazah     = teknisi?.ijazah     ?? null;
    const ktp        = teknisi?.ktp        ?? null;
    const sertifikat = teknisi?.sertifikat ?? null;

    const cabang        = teknisi?.cabang        ?? null;
    const nama_cabang   = cabang?.nama_cabang    ?? teknisi?.nama_cabang    ?? null;
    const alamat_cabang = cabang?.alamat_lengkap ?? teknisi?.alamat_lengkap ?? null;
    const telp_cabang   = cabang?.no_telp_cabang ?? teknisi?.no_telp_cabang ?? null;
    const owner_nama    = cabang?.owner?.nama    ?? teknisi?.owner_nama     ?? null;

    const initial = nama.charAt(0).toUpperCase();

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    {/* HEADER + TOMBOL KEMBALI */}
                    <div className="flex items-center gap-4 mb-8">
                        <button
                            onClick={() => router.visit("/admin/pengguna/teknisi")}
                            className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors text-slate-400 hover:text-white shrink-0"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <div>
                            <h2 className="text-white text-2xl font-black tracking-tight">
                                Detail Teknisi
                            </h2>
                            <p className="text-slate-400 text-xs mt-1">
                                Informasi lengkap dan dokumen profesional teknisi.
                            </p>
                        </div>
                    </div>

                    {/* ERROR STATE */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
                            </svg>
                            <p className="text-red-400 text-sm font-bold">{error}</p>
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
                                    <p className="text-white font-black text-lg tracking-wide">{nama}</p>
                                    <p className="text-slate-500 text-xs mt-1">{email}</p>
                                    <span className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-orange-500/10 text-orange-400 border border-orange-500/20">
                                        {role}
                                    </span>
                                    <div className={`mt-3 flex items-center gap-2 ${is_verified ? "text-[#00e676]" : "text-yellow-400"}`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${
                                            is_verified
                                                ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                : "bg-yellow-400"
                                        }`}></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                            {is_verified ? "VERIFIED" : "PENDING"}
                                        </span>
                                    </div>
                                </div>

                                {/* Card Kontak */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
                                        Informasi Kontak
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">Email</p>
                                                <p className="text-white text-xs font-bold mt-0.5">{email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">No. Telepon</p>
                                                <p className="text-white text-xs font-bold mt-0.5">{no_telp}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── KOLOM KANAN ── */}
                            <div className="lg:col-span-2 space-y-6">

                                {/* Card Deskripsi */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-3">
                                        Deskripsi Profesional
                                    </h3>
                                    <p className="text-slate-300 text-sm leading-relaxed">{deskripsi}</p>
                                </div>

                                {/* Card Cabang & Owner */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
                                        Cabang & Owner
                                    </h3>
                                    {nama_cabang ? (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">Nama Cabang</p>
                                                <p className="text-white text-sm font-bold mt-1">{nama_cabang}</p>
                                            </div>
                                            {owner_nama && (
                                                <div>
                                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">Nama Owner</p>
                                                    <p className="text-white text-sm font-bold mt-1">{owner_nama}</p>
                                                </div>
                                            )}
                                            {telp_cabang && (
                                                <div>
                                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">Telepon Cabang</p>
                                                    <p className="text-white text-sm font-bold mt-1">{telp_cabang}</p>
                                                </div>
                                            )}
                                            {alamat_cabang && (
                                                <div className="col-span-2">
                                                    <p className="text-[10px] text-slate-600 uppercase tracking-wider font-bold">Alamat</p>
                                                    <p className="text-white text-sm font-bold mt-1">{alamat_cabang}</p>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3 py-2">
                                            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                </svg>
                                            </div>
                                            <p className="text-slate-500 text-sm">Belum terdaftar di cabang manapun.</p>
                                        </div>
                                    )}
                                </div>

                                {/* Card Dokumen Profesional */}
                                <div className="bg-[#031225] border border-slate-800 rounded-xl p-5">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
                                        Dokumen Profesional
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <DocCard
                                            label="Ijazah"
                                            url={ijazah}
                                            colorClass="text-blue-400"
                                            borderClass="border-blue-500/20"
                                            bgClass="bg-blue-500/5"
                                            iconPath="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                        />
                                        <DocCard
                                            label="Sertifikat"
                                            url={sertifikat}
                                            colorClass="text-purple-400"
                                            borderClass="border-purple-500/20"
                                            bgClass="bg-purple-500/5"
                                            iconPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                        />
                                        <DocCard
                                            label="KTP"
                                            url={ktp}
                                            colorClass="text-green-400"
                                            borderClass="border-green-500/20"
                                            bgClass="bg-green-500/5"
                                            iconPath="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2"
                                        />
                                    </div>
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