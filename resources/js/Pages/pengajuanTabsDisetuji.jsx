import React, { useState } from "react";
import { Head, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import TabsBar from "@/Components/TabsBar";
import SearchBar from "@/Components/SearchBar";
import Copyright from "@/Components/Copyright";

export default function PengajuanTabsAjuan({
    cabangFromBackend = [],
    Ajuan,
    Disetujui,
    Ditolak,
}) {
    const { url } = usePage();
    const [searchTerm, setSearchTerm] = useState("");

    const navigationTabs = [
        {
            label: "Ajuan",
            count: Ajuan ?? 0,
            href: "/admin/pengajuan",
            isActive: url === "/admin/pengajuan",
        },
        {
            label: "Disetujui",
            count: Disetujui ?? 0,
            href: "/admin/pengajuan/disetujui",
            isActive: url === "/admin/pengajuan/disetujui",
        },
        {
            label: "Ditolak",
            count: Ditolak ?? 0,
            href: "/admin/pengajuan/ditolak",
            isActive: url === "/admin/pengajuan/ditolak",
        },
    ];

    // Filter data berdasarkan search term
    const filteredData = cabangFromBackend?.filter((cabang) =>
        cabang.nama_cabang?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cabang.alamat_lengkap?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Pengajuan Toko" />

            {/* Sidebar di Kiri */}
            <Sidebar />

            <main className="flex-1 flex flex-col">
                <div className="p-8 flex-1">
                    {/* Header Section */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-white mb-2">
                            Pengajuan Toko Baru
                        </h1>
                        <p className="text-slate-400 text-sm">
                            Kelola dan verifikasi pendaftaran mitra teknisi baru di platform TeknisiKu.
                        </p>
                    </div>

                    {/* Search Bar Section */}
                    <div className="flex justify-between items-center mb-6">
                        <div className="w-1/3">
                            <SearchBar
                                value={searchTerm}
                                onChange={setSearchTerm}
                                placeholder="Cari pengajuan..."
                            />
                        </div>
                    </div>

                    <TabsBar tabs={navigationTabs} />

                    {/* Table Section */}
                    <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl mt-6">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-800/30">
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Nama Cabang
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Alamat
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Status
                                    </th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Tanggal
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.length > 0 ? (
                                    filteredData.map((cabang) => (
                                        <tr
                                            key={cabang.id_cabang}
                                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                        >
                                            <td className="p-4">
                                                <p className="text-white font-bold text-sm">
                                                    {cabang.nama_cabang}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-slate-400 text-sm">
                                                    {cabang.alamat_lengkap}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-yellow-500 text-xs font-bold uppercase">
                                                    {cabang.status_approval}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <p className="text-slate-300 text-sm">
                                                    {cabang.created_at ? new Date(cabang.created_at).toLocaleDateString() : '-'}
                                                </p>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="p-8 text-center text-slate-500 text-sm">
                                            Tidak ada data pengajuan pending.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                <Copyright />
            </main>
        </div>
    );
}
