import React, { useState } from "react";
import { Head, usePage, router } from "@inertiajs/react";

import Sidebar from "@/Components/Sidebar";
import TabsBar from "@/Components/TabsBar";
import SearchBar from "@/Components/SearchBar";
import Badge from "@/Components/Badge";
import Button from "@/Components/Button";
import Modal from "@/Components/Modal";
import Warning from "@/Components/Warning";
import DataNotFound from "@/Components/DataNotFound";
import Copyright from "@/Components/Copyright";

export default function PengajuanTabsDitolak({
    cabangFromBackend = [],
    Ajuan,
    Disetujui,
    Ditolak,
}) {

    const { url } = usePage();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCabang, setSelectedCabang] = useState(null);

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

    const filteredData =
        cabangFromBackend?.filter(
            (cabang) =>
                cabang.nama_cabang
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase()) ||

                cabang.alamat_lengkap
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase())
        ) || [];

    return (
        <div className="flex min-h-screen bg-[#020b17]">

            <Head title="Pengajuan Cabang Ditolak" />

            <Sidebar />

            <main className="flex-1 flex flex-col">

                <div className="p-8 flex-1">

                    <div className="mb-8">

                        <h1 className="text-2xl font-bold text-white mb-2">
                            Pengajuan Cabang Ditolak
                        </h1>

                        <p className="text-slate-400 text-sm">
                            Daftar cabang yang ditolak.
                        </p>

                    </div>

                    <Warning
                        message="Daftar cabang yang ditolak admin."
                        className="mb-6"
                    />

                    <div className="flex justify-between items-center mb-6">

                        <div className="w-1/3">

                            <SearchBar
                                value={searchTerm}
                                onChange={setSearchTerm}
                                placeholder="Cari cabang..."
                            />

                        </div>

                    </div>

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

                                    <th className="p-4 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                        Aksi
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

                                                <Badge variant="danger">
                                                    {cabang.status_approval}
                                                </Badge>

                                            </td>

                                            <td className="p-4">

                                                <p className="text-slate-300 text-sm">
                                                    {
                                                        cabang.created_at
                                                            ? new Date(
                                                                  cabang.created_at
                                                              ).toLocaleDateString()
                                                            : "-"
                                                    }
                                                </p>

                                            </td>

                                            <td className="p-4 text-center">

                                                <Button
                                                    variant="danger"
                                                    className="w-auto px-4 py-2 text-xs"
                                                    onClick={() =>
                                                        router.visit(`/admin/pengajuan/${cabang.id_cabang}/detail?from=banned`)
                                                    }
                                                >
                                                    Detail
                                                </Button>

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>

                                        <td colSpan="5">

                                            <DataNotFound
                                                message="Tidak ada data toko ditolak."
                                            />

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

                <Copyright />

            </main>

            <Modal
                isOpen={!!selectedCabang}
                onClose={() => setSelectedCabang(null)}
                title="Detail Toko Ditolak"
                footer={null}
            >

                <div className="space-y-4">

                    <div>

                        <p className="text-slate-500 text-xs mb-1">
                            Nama Cabang
                        </p>

                        <p className="text-white font-bold">
                            {selectedCabang?.nama_cabang}
                        </p>

                    </div>

                    <div>

                        <p className="text-slate-500 text-xs mb-1">
                            Alamat
                        </p>

                        <p className="text-slate-300">
                            {selectedCabang?.alamat_lengkap}
                        </p>

                    </div>

                    <div>

                        <p className="text-slate-500 text-xs mb-1">
                            Nomor Telepon
                        </p>

                        <p className="text-slate-300">
                            {selectedCabang?.no_telp_cabang}
                        </p>

                    </div>

                </div>

            </Modal>

        </div>
    );
}
