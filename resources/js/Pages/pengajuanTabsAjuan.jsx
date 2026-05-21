import React from "react";
import { Link, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";


export default function PengajuanTabsAjuan({
    cabangFromBackend = [],
    Ajuan,
    Disetujui,
    Ditolak,
}) {

    const { url } = usePage();

    const tabs = [
        {
            name: "Ajuan",
            href: "/admin/pengajuan/ajuan",
            count: Ajuan ?? 0,
        },
        {
            name: "Disetujui",
            href: "/admin/pengajuan/disetujui",
            count: Disetujui ?? 0,
        },
        {
            name: "Ditolak",
            href: "/admin/pengajuan/ditolak",
            count: Ditolak ?? 0,
        },
    ];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">

            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">

                <div>

                    {/* HEADER */}
                    <div className="mb-8">

                        <h2 className="text-white text-2xl font-black tracking-tight">
                            Pengajuan Toko
                        </h2>

                        <p className="text-slate-400 text-xs mt-1">
                            Kelola dan verifikasi pengajuan toko baru di platform TeknisiKu.
                        </p>

                    </div>

                    {/* TABS */}
                    <div className="flex gap-6 border-b border-slate-800 mb-6">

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

                    {/* TABLE */}
                    <div className="bg-[#031225] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">

                        <table className="w-full text-left border-collapse">

                            <thead>

                                <tr className="bg-[#041833]/50">

                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-center w-16">
                                        NO
                                    </th>

                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50">
                                        NAMA CABANG
                                    </th>

                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50">
                                        NOMOR TELEPON
                                    </th>

                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50">
                                        TANGGAL PENGAJUAN
                                    </th>

                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-center">
                                        STATUS
                                    </th>

                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50 text-right pr-8">
                                        AKSI
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {cabangFromBackend.length === 0 ? (

                                    <tr>

                                        <td
                                            colSpan={6}
                                            className="p-8 text-center text-slate-500 text-sm"
                                        >
                                            Belum ada pengajuan toko.
                                        </td>

                                    </tr>

                                ) : (

                                    cabangFromBackend.map((cabang, index) => (

                                        <tr
                                            key={cabang.id_cabang ?? index}
                                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                        >

                                            {/* NO */}
                                            <td className="p-4 text-center text-slate-500 text-xs font-bold">
                                                {index + 1}
                                            </td>

                                            {/* NAMA CABANG */}
                                            <td className="p-4">

                                                <p className="text-white font-bold text-sm tracking-wide">
                                                    {cabang.nama_cabang}
                                                </p>

                                            </td>

                                            {/* NO TELP */}
                                            <td className="p-4">

                                                <p className="text-slate-300 text-sm">
                                                    {cabang.no_telp_cabang}
                                                </p>

                                            </td>

                                            {/* TANGGAL */}
                                            <td className="p-4">

                                                <p className="text-slate-400 text-sm">
                                                    {new Date(
                                                        cabang.created_at
                                                    ).toLocaleDateString()}
                                                </p>

                                            </td>

                                            {/* STATUS */}
                                            <td className="p-4 text-center">

                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                                                    {cabang.status_approval}
                                                </span>

                                            </td>

                                            {/* AKSI */}
                                            <td className="p-4 text-right pr-8">

                                                <button
                                                    className="bg-[#ee7711] hover:bg-orange-600 transition-colors text-white text-[11px] font-black py-2 px-4 rounded-lg uppercase tracking-widest shadow-lg shadow-orange-600/20"
                                                >
                                                    Detail
                                                </button>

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

        </div>
    );
}