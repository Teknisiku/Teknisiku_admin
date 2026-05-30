import React, { useState, useMemo } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Modal from "@/Components/Modal";
import SearchBar from "@/Components/SearchBar"; // Pastikan pathnya benar

export default function PenggunaTabsAdmin({ usersFromBackend, Admin, Pengguna, Teknisi, Owner, user }) {
    const { url } = usePage();
    const [showAddModal, setShowAddModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    const rawData = usersFromBackend ?? [];

    // Filter data berdasarkan SearchBar dan pastikan diri sendiri selalu nomor 1
    const filteredData = useMemo(() => {
        const filtered = rawData.filter((item) => {
            const name = (item.nama ?? item.name ?? "").toLowerCase();
            const email = (item.email ?? "").toLowerCase();
            return name.includes(searchQuery.toLowerCase()) || email.includes(searchQuery.toLowerCase());
        });

        // Validasi penentuan is_self secara dinamis untuk sorting dan proteksi hapus
        const processed = filtered.map((item) => {
            const isSelf = item.is_self || (user?.id && item.id === user.id) || (user?.email && item.email === user.email);
            return { ...item, is_self: !!isSelf };
        });

        // Urutkan secara mutlak: yang sedang login ditaruh paling atas (No. 1)
        return processed.sort((a, b) => {
            if (a.is_self && !b.is_self) return -1;
            if (!a.is_self && b.is_self) return 1;
            return 0;
        });
    }, [rawData, searchQuery, user]);

    const tabs = [
        { name: "Admin",    href: "/admin/pengguna/admin",    count: Admin    ?? 0 },
        { name: "Pengguna", href: "/admin/pengguna/user",     count: Pengguna ?? 0 },
        { name: "Teknisi",  href: "/admin/pengguna/teknisi",  count: Teknisi  ?? 0 },
        { name: "Owner",    href: "/admin/pengguna/owner",    count: Owner    ?? 0 },
    ];

    const confirmHapus = () => {
        if (!confirmDelete) return;
        router.delete(`/admin/pengguna/${confirmDelete.id}`, {
            preserveScroll: true,
            onSuccess: () => setConfirmDelete(null),
            onError: () => setConfirmDelete(null),
        });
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
                                Manajemen Pengguna
                            </h2>
                            <p className="text-slate-400 text-xs mt-1">
                                Kelola seluruh akun pelanggan dan teknisi dalam sistem.
                            </p>
                        </div>
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="bg-[#ee7711] hover:bg-orange-600 transition-colors text-white text-sm font-bold py-2.5 px-5 rounded-lg flex items-center gap-2 shadow-lg shadow-orange-600/20"
                        >
                            + Tambah Pengguna
                        </button>
                    </div>

                    {/* SEARCH & TABS */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex gap-6 border-b border-slate-800 md:border-none">
                            {tabs.map((tab, index) => {
                                const isActive = url === tab.href || (url === "/admin/pengguna" && tab.name === "Admin");
                                return (
                                    <Link
                                        key={index}
                                        href={tab.href}
                                        className={`pb-3 flex items-center gap-2 text-sm font-bold transition-all duration-200 border-b-2 -mb-[2px] ${
                                            isActive ? "text-[#ee7711] border-[#ee7711]" : "text-slate-400 border-transparent hover:text-white"
                                        }`}
                                    >
                                        {tab.name}
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                            isActive ? "bg-white text-black" : "bg-slate-800 text-slate-300"
                                        }`}>
                                            {tab.count}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* IMPLEMENTASI SEARCHBAR */}
                        <div className="w-full md:w-80">
                            <SearchBar
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="Cari nama atau email..."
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
                                            Data tidak ditemukan.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredData.map((row, index) => (
                                        <tr
                                            key={row.id ?? index}
                                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                        >
                                            {/* NOMOR INCREMENT */}
                                            <td className="p-4 text-center text-slate-500 text-xs font-bold">
                                                {index + 1}
                                            </td>

                                            {/* Nama & Email (Avatar Gambar Profile) */}
                                            <td className="p-4 flex items-center gap-4">
                                                {row.gambar_profile ? (
                                                    <img
                                                        src={row.gambar_profile}
                                                        alt={row.nama}
                                                        className="w-10 h-10 rounded-full object-cover border border-slate-700 shadow-md"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-sm text-white font-bold shadow-inner border border-slate-700">
                                                        {(row.nama ?? row.name ?? "?").charAt(0).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    {/* Badge "Kamu" sudah dihapus dari sini */}
                                                    <p className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                                                        {row.nama ?? row.name}
                                                    </p>
                                                    <p className="text-slate-500 text-xs mt-0.5">
                                                        {row.email}
                                                    </p>
                                                </div>
                                            </td>

                                            {/* Role badge */}
                                            <td className="p-4 text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-500/10 text-[#ff4d4d] border border-red-500/20">
                                                    {row.role ?? "ADMIN"}
                                                </span>
                                            </td>

                                            {/* Verifikasi status */}
                                            <td className="p-4 text-center">
                                                <div className={`flex items-center justify-center gap-2 ${row.verified || row.is_verified ? "text-[#00e676]" : "text-yellow-400"}`}>
                                                    <div className={`w-1.5 h-1.5 rounded-full ${row.verified || row.is_verified ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]" : "bg-yellow-400"}`}></div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest">
                                                        {row.verified || row.is_verified ? "VERIFIED" : "PENDING"}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Tombol aksi hapus (tetap disembunyikan secara aman untuk akun sendiri) */}
                                            <td className="p-4 text-right pr-8">
                                                {!row.is_self && (
                                                    <button
                                                        onClick={() => setConfirmDelete(row)}
                                                        className="text-[#ff4d4d] hover:text-red-300 text-[11px] font-black transition-colors uppercase tracking-widest"
                                                    >
                                                        HAPUS
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="mt-12 text-center pb-4">
                    <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                        © 2026 TEKNISIKU - ALL RIGHTS RESERVED
                    </p>
                </div>
            </main>

            {/* MODAL TAMBAH ADMIN */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Tambah Akun Admin">
                <div className="space-y-4 pt-2">
                    <p className="text-sm text-slate-400 mb-4">Isi form di bawah ini untuk mendaftarkan akun administrator baru.</p>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">Nama Lengkap</label>
                        <input type="text" className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] outline-none text-sm" placeholder="Masukkan nama..." />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">Email</label>
                        <input type="email" className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] outline-none text-sm" placeholder="admin@teknisiku.id" />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors">Batal</button>
                        <button className="px-4 py-2 text-sm font-bold text-white bg-[#ee7711] rounded-lg hover:bg-orange-600">Simpan Admin</button>
                    </div>
                </div>
            </Modal>

            {/* MODAL KONFIRMASI HAPUS */}
            <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Konfirmasi Hapus Admin">
                <p className="text-sm text-slate-400 pt-2">
                    Kamu yakin ingin menghapus akun <span className="text-white font-bold">{confirmDelete?.nama ?? confirmDelete?.name}</span>? Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="flex justify-end gap-3 mt-6">
                    <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white">Batal</button>
                    <button onClick={confirmHapus} className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-500">Ya, Hapus</button>
                </div>
            </Modal>
        </div>
    );
}