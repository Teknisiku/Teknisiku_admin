import React from "react";
import { usePage } from "@inertiajs/react";
import TabsBar from "@/Components/TabsBar";

export default function PengajuanTabsAjuan({
    cabangFromBackend,
}) {

    const { url } = usePage();

    const navigationTabs = [
        {
            label: "Ajuan",
            href: "/admin/pengajuan/ajuan",
            isActive: url === "/admin/pengajuan/ajuan",
        },
        {
            label: "Disetujui",
            href: "/admin/pengajuan/disetujui",
            isActive: url === "/admin/pengajuan/disetujui",
        },
        {
            label: "Ditolak",
            href: "/admin/pengajuan/ditolak",
            isActive: url === "/admin/pengajuan/ditolak",
        },
    ];

    return (
        <>

            <TabsBar tabs={navigationTabs} />

            <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl mt-6">

                <table className="w-full text-left border-collapse">

                    <thead>

                        <tr className="bg-slate-800/30">

                            <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                Nama Cabang
                            </th>

                            <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                Nomor Telepon
                            </th>

                            <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                Tanggal Pengajuan
                            </th>

                            <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                Status
                            </th>

                            <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                Aksi
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        {
                            cabangFromBackend?.map((cabang) => (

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

                                        <p className="text-slate-300 text-sm">
                                            {cabang.no_telp_cabang}
                                        </p>

                                    </td>

                                    <td className="p-4">

                                        <p className="text-slate-300 text-sm">
                                            {new Date(cabang.created_at).toLocaleDateString()}
                                        </p>

                                    </td>

                                    <td className="p-4">

                                        <span className="text-yellow-500 text-xs font-bold uppercase">
                                            {cabang.status_approval}
                                        </span>

                                    </td>

                                    <td className="p-4">

                                        <button
                                            className="bg-orange-500 hover:bg-orange-600 text-white text-xs px-4 py-2 rounded-lg font-bold transition"
                                        >
                                            Detail
                                        </button>

                                    </td>

                                </tr>

                            ))
                        }

                    </tbody>

                </table>

            </div>

        </>
    );
}