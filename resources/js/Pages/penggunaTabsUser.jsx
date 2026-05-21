import React, { useState, useMemo } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Warning from "@/Components/Warning";
import SearchBar from "@/Components/SearchBar"; // Pastikan komponen ini ada

export default function PenggunaTabsUser({
    usersFromBackend,
    Admin,
    Pengguna,
    Teknisi,
    Owner,
}) {
    const { url } = usePage();
    const [searchQuery, setSearchQuery] = useState("");

    const rawData = usersFromBackend ?? [];

    // Implementasi Search (Filter Nama atau Email)
    const filteredData = useMemo(() => {
        return rawData.filter((user) => {
            const name = (user.nama ?? user.name ?? "").toLowerCase();
            const email = (user.email ?? "").toLowerCase();
            return (
                name.includes(searchQuery.toLowerCase()) ||
                email.includes(searchQuery.toLowerCase())
            );
        });
    }, [rawData, searchQuery]);

    const tabs = [
        { name: "Admin",    href: "/admin/pengguna/admin",    count: Admin    ?? 0 },
        { name: "Pengguna", href: "/admin/pengguna/user",     count: Pengguna ?? 0 },
        { name: "Teknisi",  href: "/admin/pengguna/teknisi",  count: Teknisi  ?? 0 },
        { name: "Owner",    href: "/admin/pengguna/owner",    count: Owner    ?? 0 },
    ];

    // Fungsi handle yang fleksibel mendeteksi segala jenis penamaan ID dari Supabase
    const handleLihatPerangkat = (row) => {
        const targetId = row.id_user ?? row.id ?? row.user_id ?? row.uid;
        
        if (!targetId) {
            console.error("Gagal mendeteksi User ID pada data:", row);
            alert("Gagal memproses data: ID Pengguna tidak ditemukan.");
            return;
        }

        router.visit(`/admin/pengguna/user/${targetId}/perangkat`);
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
                                Kelola seluruh akun pelanggan dan teknisi dalam sistem.
                            </p>
                        </div>
                    </div>

                    {/* WARNING — Tetap di atas Tabs sesuai permintaan */}
                    <div className="mb-6">
                        <Warning message="Admin tidak memiliki akses untuk menghapus data ini." />
                    </div>

                    {/* TABS & SEARCHBAR */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex gap-6 border-b border-slate-800 md:border-none">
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

                        {/* Implementasi SearchBar */}
                        <div className="w-full md:w-80">
                            <SearchBar
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="Cari pelanggan..."
                            />
                        </div>
                    </div>

                    {/* TABLE */}
                    <div className="bg-[#031225] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#041833]/50">
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 w-16 text-center">
                                        NO
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50">
                                        NAMA & EMAIL
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-center">
                                        ROLE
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
                                {filteredData.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-slate-500 text-sm">
                                            Tidak ada data pengguna yang ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredData.map((row, index) => {
                                        // Key react unik menggunakan fallback berlapis
                                        const rowKey = row.id_user ?? row.id ?? `user-row-${index}`;

                                        return (
                                            <tr
                                                key={rowKey}
                                                className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                            >
                                                {/* Kolom NO Inkrement */}
                                                <td className="p-4 text-center text-slate-500 text-xs font-bold">
                                                    {index + 1}
                                                </td>

                                                {/* Nama & Email + Gambar Profile */}
                                                <td className="p-4 flex items-center gap-4">
                                                    {row.foto_profil || row.profile_photo_url ? (
                                                        <img
                                                            src={row.foto_profil ?? row.profile_photo_url}
                                                            alt="profile"
                                                            className="w-9 h-9 rounded-full object-cover border border-slate-700 shadow-md"
                                                        />
                                                    ) : (
                                                        <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm text-white font-bold shadow-inner border border-slate-600">
                                                            {(row.nama ?? row.name ?? "?")
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="text-white font-bold text-sm tracking-wide">
                                                            {row.nama ?? row.name}
                                                        </p>
                                                        <p className="text-slate-500 text-xs mt-0.5">
                                                            {row.email}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="p-4 text-center">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-500/10 text-green-400 border border-green-500/20">
                                                        {row.role ?? row.role_name ?? "USER"}
                                                    </span>
                                                </td>

                                                <td className="p-4 text-center">
                                                    <div className={`flex items-center justify-center gap-2 ${
                                                        row.verified || row.is_verified
                                                            ? "text-[#00e676]"
                                                            : "text-yellow-400"
                                                    }`}>
                                                        <div className={`w-1.5 h-1.5 rounded-full ${
                                                            row.verified || row.is_verified
                                                                ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                                : "bg-yellow-400"
                                                        }`}></div>
                                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                                            {row.verified || row.is_verified ? "VERIFIED" : "PENDING"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="p-4 text-right pr-8">
                                                    <button
                                                        onClick={() => handleLihatPerangkat(row)}
                                                        className="text-[#ee7711] hover:text-orange-300 text-[11px] font-black transition-colors uppercase tracking-widest"
                                                    >
                                                        LIHAT PERANGKAT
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