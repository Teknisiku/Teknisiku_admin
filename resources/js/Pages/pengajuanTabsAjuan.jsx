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
import Pagination from "@/Components/Pagination";
import Copyright from "@/Components/Copyright";

export default function PengajuanTabsAjuan({
    cabangFromBackend = [],
    Ajuan,
    Disetujui,
    Ditolak,
}) {

    const { url } = usePage();

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCabang, setSelectedCabang] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);

    const itemsPerPage = 5;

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

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    const currentData = filteredData.slice(startIndex, endIndex);

    const paginationLinks = [
        {
            url: currentPage > 1 ? "#" : null,
            label: "&laquo; Previous",
            active: false,
            page: currentPage - 1,
        },

        ...Array.from({ length: totalPages }, (_, index) => ({
            url: "#",
            label: (index + 1).toString(),
            active: currentPage === index + 1,
            page: index + 1,
        })),

        {
            url: currentPage < totalPages ? "#" : null,
            label: "Next &raquo;",
            active: false,
            page: currentPage + 1,
        },
    ];

    return (
        <div className="flex min-h-screen bg-[#020b17]">

            <Head title="Pengajuan Cabang" />

            {/* SIDEBAR */}
            <Sidebar />

            <main className="flex-1 flex flex-col">

                <div className="p-8 flex-1">

                    {/* HEADER */}
                    <div className="mb-8">

                        <h1 className="text-2xl font-bold text-white mb-2">
                            Pengajuan Cabang Baru
                        </h1>

                        <p className="text-slate-400 text-sm">
                            Daftar cabang yang telah diajukan.
                        </p>

                    </div>

                    {/* WARNING */}
                    <Warning
                        message="Pastikan data cabang valid sebelum menyetujui pengajuan."
                        className="mb-6"
                    />

                    {/* SEARCH */}
                    <div className="flex justify-between items-center mb-6">

                        <div className="w-1/3">

                            <SearchBar
                                value={searchTerm}
                                onChange={(value) => {
                                    setSearchTerm(value);
                                    setCurrentPage(1);
                                }}
                                placeholder="Cari cabang..."
                            />

                        </div>

                    </div>

                    {/* TABS */}
                    <TabsBar tabs={navigationTabs} />

                    {/* TABLE */}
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

                                {currentData.length > 0 ? (

                                    currentData.map((cabang) => (

                                        <tr
                                            key={cabang.id_cabang}
                                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                        >

                                            {/* NAMA CABANG */}
                                            <td className="p-4">

                                                <p className="text-white font-bold text-sm">
                                                    {cabang.nama_cabang}
                                                </p>

                                            </td>

                                            {/* ALAMAT */}
                                            <td className="p-4">

                                                <p className="text-slate-400 text-sm">
                                                    {cabang.alamat_lengkap}
                                                </p>

                                            </td>

                                            {/* STATUS */}
                                            <td className="p-4">

                                                <Badge variant="warning">
                                                    {cabang.status_approval}
                                                </Badge>

                                            </td>

                                            {/* CREATED */}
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

                                            {/* AKSI */}
                                            <td className="p-4 text-center">

                                                <Button
                                                    variant="warning"
                                                    className="w-auto px-4 py-2 text-xs"
                                                    onClick={() =>
                                                        router.visit(`/admin/pengajuan/${cabang.id_cabang}/detail?from=pending`)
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
                                                message="Tidak ada data pengajuan pending."
                                            />

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                        {/* PAGINATION */}
                        <div className="p-4 border-t border-slate-800">

                            <div className="flex items-center justify-center gap-2">

                                {paginationLinks.map((link, index) => (

                                    <button
                                        key={index}
                                        disabled={!link.url}
                                        onClick={() => setCurrentPage(link.page)}
                                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                            link.active
                                                ? "bg-[#ee7711] text-white"
                                                : "bg-slate-900/50 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white"
                                        } disabled:opacity-40`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />

                                ))}

                            </div>

                        </div>

                    </div>

                </div>

                {/* FOOTER */}
                <Copyright />

            </main>

            {/* MODAL DETAIL */}
            <Modal
                isOpen={!!selectedCabang}
                onClose={() => setSelectedCabang(null)}
                title="Detail Pengajuan"
                footer={
                    <>
                        <Button
                            variant="danger"
                            className="w-auto"
                        >
                            Tolak
                        </Button>

                        <Button
                            variant="warning"
                            className="w-auto"
                        >
                            Setujui
                        </Button>
                    </>
                }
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
