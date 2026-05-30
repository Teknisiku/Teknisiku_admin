import React, { useState, useMemo } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Warning from "@/Components/Warning";

export default function PenggunaTabsTeknisi({
    usersFromBackend,
    Admin,
    Pengguna,
    Teknisi,
    Owner,
}) {
    const { url } = usePage();
    const [search, setSearch] = useState("");

    const displayData = usersFromBackend ?? [];

    const filtered = useMemo(() => {
        return displayData.filter((row) => {
            const nama = (row.nama ?? "").toLowerCase();
            const email = (row.email ?? "").toLowerCase();
            return (
                nama.includes(search.toLowerCase()) ||
                email.includes(search.toLowerCase())
            );
        });
    }, [displayData, search]);

    const tabs = [
        { name: "Admin", href: "/admin/pengguna/admin", count: Admin ?? 0 },
        {
            name: "Pengguna",
            href: "/admin/pengguna/user",
            count: Pengguna ?? 0,
        },
        {
            name: "Teknisi",
            href: "/admin/pengguna/teknisi",
            count: Teknisi ?? 0,
        },
        { name: "Owner", href: "/admin/pengguna/owner", count: Owner ?? 0 },
    ];

    const handleDetail = (row) => {
        // id_user adalah field yang benar sesuai Scramble
        const targetId = row.id_user ?? row.id ?? row.user_id;

        if (!targetId) {
            console.error("Gagal mendeteksi ID teknisi:", row);
            alert("Gagal memproses: ID Teknisi tidak ditemukan.");
            return;
        }

        router.visit(`/admin/pengguna/teknisi/${targetId}/detail`);
    };

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    {/* HEADER */}
                    <div className="flex items-start justify-between mb-8">
                        <div>
                            <h2 className="text-white text-2xl font-black tracking-tight">
                                Manajemen Pengguna Admin
                            </h2>
                            <p className="text-slate-400 text-xs mt-1">
                                Kelola seluruh akun pelanggan dan teknisi dalam
                                sistem.
                            </p>
                        </div>
                    </div>

                    {/* WARNING */}
                    <div className="mb-6">
                        <Warning message="Admin tidak memiliki akses untuk menghapus data ini." />
                    </div>

                    {/* TABS + SEARCH */}
                    <div className="flex items-center justify-between border-b border-slate-800 mb-6">
                        <div className="flex gap-6">
                            {tabs.map((tab, index) => {
                                const isActive = url === tab.href;
                                return (
                                    <Link
                                        key={index}
                                        href={tab.href}
                                        className={`pb-3 flex items-center gap-2 text-sm font-bold transition-all duration-200 border-b-2 -mb-[2px] ${
                                            isActive
                                                ? "text-[#ee7711] border-[#ee7711]"
                                                : "text-slate-400 border-transparent hover:text-white"
                                        }`}
                                    >
                                        {tab.name}
                                        <span
                                            className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                                isActive
                                                    ? "bg-white text-black"
                                                    : "bg-slate-800 text-slate-300"
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Search */}
                        <div className="relative mb-3">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                                />
                            </svg>
                            <input
                                type="text"
                                placeholder="Cari teknisi..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="bg-[#031225] border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-white text-xs placeholder-slate-500 focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711] outline-none w-56 transition-colors"
                            />
                        </div>
                    </div>

                    {/* TABLE */}
                    <div className="bg-[#031225] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#041833]/50">
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 w-12 text-center">
                                        NO
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50">
                                        NAMA & EMAIL
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-center">
                                        ROLE
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-center">
                                        CABANG & OWNER
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-center">
                                        VERIFIKASI
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-right pr-8">
                                        AKSI
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="p-8 text-center text-slate-500 text-sm"
                                        >
                                            {search
                                                ? "Tidak ada teknisi yang cocok."
                                                : "Tidak ada data teknisi."}
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((row, index) => {
                                        const rowKey =
                                            row.id_user ??
                                            row.id ??
                                            `row-${index}`;
                                        return (
                                            <tr
                                                key={rowKey}
                                                className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                            >
                                                {/* No */}
                                                <td className="p-4 text-slate-500 text-xs font-bold text-center">
                                                    {index + 1}
                                                </td>

                                                {/* Nama & Email */}
                                                <td className="p-4">
                                                    <div className="flex items-center gap-4">
                                                        {/* gambar_profile sesuai field Scramble */}
                                                        {row.gambar_profile ? (
                                                            <img
                                                                src={
                                                                    row.gambar_profile
                                                                }
                                                                alt={row.nama}
                                                                className="w-9 h-9 rounded-full object-cover border border-slate-700 shadow-md shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm text-white font-bold shadow-inner border border-slate-600 shrink-0">
                                                                {(
                                                                    row.nama ??
                                                                    "?"
                                                                )
                                                                    .charAt(0)
                                                                    .toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="text-white font-bold text-sm tracking-wide">
                                                                {row.nama}
                                                            </p>
                                                            <p className="text-slate-500 text-xs mt-0.5">
                                                                {row.email}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Role */}
                                                <td className="p-4 text-center">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-orange-500/10 text-orange-400 border border-orange-500/20">
                                                        {row.role ?? "TEKNISI"}
                                                    </span>
                                                </td>

                                                {/* Cabang & Owner */}
                                                <td className="p-4 text-center">
                                                    {/* Cek apakah ada objek teknisi atau data langsung di row */}
                                                    {row.cabang ||
                                                    row.nama_cabang ||
                                                    row.teknisi?.cabang ? (
                                                        <div className="space-y-1">
                                                            <p className="text-white text-xs font-bold">
                                                                {row.nama_cabang ||
                                                                    row.cabang
                                                                        ?.nama_cabang ||
                                                                    row.teknisi
                                                                        ?.cabang
                                                                        ?.nama_cabang}
                                                            </p>
                                                            {(row.owner_nama ||
                                                                row.cabang
                                                                    ?.owner
                                                                    ?.nama) && (
                                                                <p className="text-slate-500 text-[10px]">
                                                                    Owner:{" "}
                                                                    {row.owner_nama ||
                                                                        row
                                                                            .cabang
                                                                            ?.owner
                                                                            ?.nama}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-600 text-xs">
                                                            —
                                                        </span>
                                                    )}
                                                </td>

                                                {/* Verifikasi — is_verified sesuai Scramble */}
                                                <td className="p-4 text-center">
                                                    <div
                                                        className={`flex items-center justify-center gap-2 ${
                                                            row.is_verified
                                                                ? "text-[#00e676]"
                                                                : "text-yellow-400"
                                                        }`}
                                                    >
                                                        <div
                                                            className={`w-1.5 h-1.5 rounded-full ${
                                                                row.is_verified
                                                                    ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                                    : "bg-yellow-400"
                                                            }`}
                                                        ></div>
                                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                                            {row.is_verified
                                                                ? "VERIFIED"
                                                                : "PENDING"}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Aksi */}
                                                <td className="p-4 text-right pr-8">
                                                    <button
                                                        onClick={() =>
                                                            handleDetail(row)
                                                        }
                                                        className="text-[#ee7711] hover:text-orange-300 text-[11px] font-black transition-colors uppercase tracking-widest"
                                                    >
                                                        DETAIL
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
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
