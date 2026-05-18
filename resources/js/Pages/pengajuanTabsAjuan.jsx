import React from "react";
import { usePage } from "@inertiajs/react";
import TabsBar from "@/Components/TabsBar";

export default function PengajuanTabsAjuan({
    Ajuan,
    Disetujui,
    Ditolak,
    cabangFromBackend,
}) {

    const { url } = usePage();

    const navigationTabs = [
        {
            label: "Ajuan",
            count: Ajuan ?? 0,
            href: "/admin/pengajuan/ajuan",
            isActive: url === "/admin/pengajuan/ajuan",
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
                                            {new Date(cabang.created_at).toLocaleDateString()}
                                        </p>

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