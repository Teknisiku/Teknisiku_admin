// penggunaTabsAdmin.jsx
import React, { useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Modal from "@/Components/Modal";

export default function PenggunaTabsAdmin({ usersFromBackend, Admin, Pengguna, Teknisi, Owner }) {
    const { url } = usePage();
    const [showAddModal, setShowAddModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null); // menyimpan user yang akan dihapus

    const displayData = usersFromBackend ?? [];

    const tabs = [
        { name: "Admin",    href: "/admin/pengguna/admin",   count: Admin    ?? 0 },
        { name: "Pengguna", href: "/admin/pengguna/user",    count: Pengguna ?? 0 },
        { name: "Teknisi",  href: "/admin/pengguna/teknisi", count: Teknisi  ?? 0 },
        { name: "Owner",    href: "/admin/pengguna/owner",   count: Owner    ?? 0 },
    ];

    const handleDelete = (user) => {
        setConfirmDelete(user); // buka modal konfirmasi hapus
    };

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
                                Manajemen Pengguna Admin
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

                    {/* TABS */}
                    <div className="flex gap-6 border-b border-slate-800 mb-6">
                        {tabs.map((tab, index) => {
                            const isActive =
                                url === tab.href ||
                                (url === "/admin/pengguna" && tab.name === "Admin");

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

                    {/* TABLE */}
                    <div className="bg-[#031225] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#041833]/50">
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
                                {displayData.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-slate-500 text-sm">
                                            Tidak ada data admin.
                                        </td>
                                    </tr>
                                ) : (
                                    displayData.map((row, index) => (
                                        <tr
                                            key={row.id ?? index}
                                            className={`border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors ${
                                                row.is_self ? "bg-[#ee7711]/5" : "" // highlight subtle baris sendiri
                                            }`}
                                        >
                                            {/* Nama & Email */}
                                            <td className="p-4 flex items-center gap-4">
                                                <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm text-white font-bold shadow-inner">
                                                    {row.initial ?? (row.nama ?? row.name ?? "?").charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white font-bold text-sm tracking-wide flex items-center gap-2">
                                                        {row.nama ?? row.name}
                                                        {row.is_self && (
                                                            <span className="text-[9px] font-black uppercase tracking-widest text-[#ee7711] border border-[#ee7711]/30 bg-[#ee7711]/10 px-1.5 py-0.5 rounded-full">
                                                                Kamu
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p className="text-slate-500 text-xs mt-0.5">
                                                        {row.email}
                                                    </p>
                                                </div>
                                            </td>

                                            {/* Role */}
                                            <td className="p-4 text-center">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-500/10 text-[#ff4d4d] border border-red-500/20">
                                                    {row.role ?? row.role_name ?? "ADMIN"}
                                                </span>
                                            </td>

                                            {/* Verifikasi */}
                                            <td className="p-4 text-center">
                                                <div
                                                    className={`flex items-center justify-center gap-2 ${
                                                        row.verified || row.is_verified
                                                            ? "text-[#00e676]"
                                                            : "text-yellow-400"
                                                    }`}
                                                >
                                                    <div
                                                        className={`w-1.5 h-1.5 rounded-full ${
                                                            row.verified || row.is_verified
                                                                ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                                : "bg-yellow-400"
                                                        }`}
                                                    ></div>
                                                    <span className="text-[10px] font-black uppercase tracking-widest">
                                                        {row.verified || row.is_verified ? "VERIFIED" : "PENDING"}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Aksi — hanya HAPUS, dan hanya untuk akun selain diri sendiri */}
                                            <td className="p-4 text-right pr-8">
                                                {row.is_self ? (
                                                    <span className="text-slate-700 text-xs select-none">—</span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleDelete(row)}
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

                {/* FOOTER */}
                <div className="mt-12 text-center pb-4">
                    <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                        © 2026 TEKNISIKU - ALL RIGHTS RESERVED
                    </p>
                </div>
            </main>

            {/* MODAL TAMBAH ADMIN */}
            <Modal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                title="Tambah Akun Admin"
                footer={
                    <div className="flex justify-end gap-3 w-full">
                        <button
                            onClick={() => setShowAddModal(false)}
                            className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
                        >
                            Batal
                        </button>
                        <button className="px-4 py-2 text-sm font-bold text-white bg-[#ee7711] rounded-lg hover:bg-orange-600 transition-colors">
                            Simpan Admin
                        </button>
                    </div>
                }
            >
                <div className="space-y-4 pt-2">
                    <p className="text-sm text-slate-400 mb-4">
                        Isi form di bawah ini untuk mendaftarkan akun administrator baru.
                    </p>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711] outline-none text-sm"
                            placeholder="Masukkan nama..."
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711] outline-none text-sm"
                            placeholder="admin@teknisiku.id"
                        />
                    </div>
                </div>
            </Modal>

            {/* MODAL KONFIRMASI HAPUS */}
            <Modal
                isOpen={!!confirmDelete}
                onClose={() => setConfirmDelete(null)}
                title="Konfirmasi Hapus Admin"
                footer={
                    <div className="flex justify-end gap-3 w-full">
                        <button
                            onClick={() => setConfirmDelete(null)}
                            className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            onClick={confirmHapus}
                            className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-500 transition-colors"
                        >
                            Ya, Hapus
                        </button>
                    </div>
                }
            >
                <p className="text-sm text-slate-400 pt-2">
                    Kamu yakin ingin menghapus akun{" "}
                    <span className="text-white font-bold">
                        {confirmDelete?.nama ?? confirmDelete?.name}
                    </span>
                    ? Tindakan ini tidak dapat dibatalkan.
                </p>
            </Modal>
        </div>
    );
}