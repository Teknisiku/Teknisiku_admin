import React from "react";
import { Head, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import TabsBar from "@/Components/TabsBar";
import Warning from "@/Components/Warning"; // 1. TAMBAHKAN IMPORT INI

export default function DaftarPengguna({
    Admin,
    Pengguna,
    Teknisi,
    Owner,
    auth,
}) {
    const { props } = usePage();
    const user = auth?.user;

    const navigationTabs = [
        {
            label: "Admin",
            count: Admin ?? 0,
            href: "/admin/pengguna/admin",
            isActive: false,
        },
        {
            label: "Pengguna",
            count: Pengguna ?? 0,
            href: "/admin/pengguna/user",
            isActive: true,
        },
        {
            label: "Teknisi",
            count: Teknisi ?? 0,
            href: "/admin/pengguna/teknisi",
            isActive: false,
        },
        {
            label: "Owner",
            count: Owner ?? 0,
            href: "/admin/pengguna/owner",
            isActive: false,
        },
    ];

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Daftar Pengguna" />

            {/* Sidebar di Kiri */}
            <Sidebar />

            {/* Konten Utama */}
            <main className="flex-1">
                <div className="p-8">
                    {/* Bagian Header */}
                    <div className="mb-8 flex justify-between items-end">
                        <div>
                            <h1 className="text-2xl font-bold text-white mb-2">
                                Manajemen Pengguna Admin
                            </h1>
                            <p className="text-slate-400 text-sm">
                                Kelola seluruh akun pelanggan dan teknisi dalam sistem.
                            </p>
                        </div>
                    </div>

                    {/* 2. TARUH INLINE WARNING DI SINI (Di bawah header, di atas TabsBar) */}
                    <div className="mb-6">
                        <Warning message="Admin tidak memiliki akses untuk menghapus data ini." />
                    </div>

                    {/* Navigasi Tab */}
                    <TabsBar tabs={navigationTabs} />
                    
                    {/* Table Container */}
                    <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-800/30">
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Nama & Email
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Role
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Verifikasi
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-center">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                                    <td className="p-4 flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white font-bold">
                                            R
                                        </div>
                                        <div>
                                            <p className="text-white font-bold text-sm">
                                                RikoGembel
                                            </p>
                                            <p className="text-slate-500 text-[11px]">
                                                riko@teknisiku.id
                                            </p>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-slate-300 text-xs font-medium px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700">
                                            User
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-1.5 text-green-500">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
                                            <span className="text-[11px] font-bold uppercase">
                                                Verified
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex justify-center gap-3">
                                            <button className="text-[#ee7711] hover:text-white text-xs font-bold transition-colors uppercase tracking-tighter">
                                                Edit
                                            </button>
                                            <button className="text-red-500 hover:text-white text-xs font-bold transition-colors uppercase tracking-tighter">
                                                Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}