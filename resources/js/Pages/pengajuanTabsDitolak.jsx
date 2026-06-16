import React, { useState, useMemo } from "react";
import { usePage, router } from "@inertiajs/react";

import Sidebar from "@/Components/Sidebar";
import TabsBar from "@/Components/TabsBar";
import SearchBar from "@/Components/SearchBar";
import Badge from "@/Components/Badge";
import Button from "@/Components/Button";
import Modal from "@/Components/Modal";
import Warning from "@/Components/Warning";
import Table from "@/Components/Table";
import Pagination from "@/Components/Pagination";
import Copyright from "@/Components/Copyright";
import Header from "@/Components/Header";

export default function PengajuanTabsDitolak({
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

    const filteredData = useMemo(() => {
        return (
            cabangFromBackend?.filter(
                (cabang) =>
                    cabang.nama_cabang
                        ?.toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    cabang.alamat_lengkap
                        ?.toLowerCase()
                        .includes(searchTerm.toLowerCase()),
            ) || []
        );
    }, [cabangFromBackend, searchTerm]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentData = filteredData.slice(
        startIndex,
        startIndex + itemsPerPage,
    );

    const paginationLinks = useMemo(() => {
        const links = [];
        // Previous
        links.push({
            label: "&laquo; Previous",
            active: false,
            page: currentPage > 1 ? currentPage - 1 : undefined,
            url: currentPage > 1 ? "#" : null,
        });

        // Pages
        for (let i = 1; i <= totalPages; i++) {
            links.push({
                label: i.toString(),
                active: i === currentPage,
                page: i,
                url: "#",
            });
        }

        // Next
        links.push({
            label: "Next &raquo;",
            active: false,
            page: currentPage < totalPages ? currentPage + 1 : undefined,
            url: currentPage < totalPages ? "#" : null,
        });

        return links;
    }, [currentPage, totalPages]);

    const tableHeaders = [
        { name: "NO", align: "center", width: "5%" },
        { name: "NAMA CABANG", align: "left", width: "25%" },
        { name: "ALAMAT", align: "left", width: "35%" },
        { name: "STATUS", align: "center", width: "15%" },
        { name: "TANGGAL", align: "center", width: "10%" },
        { name: "AKSI", align: "center", width: "10%" },
    ];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Pengajuan Cabang Ditolak"
                        subtitle="Daftar cabang yang pengajuannya telah ditolak."
                        backRoute={null}
                    />

                    <Warning
                        message="Daftar cabang di bawah ini tidak memenuhi kriteria dan telah ditolak oleh admin."
                        className="mb-2"
                    />

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                        <div className="flex-1">
                            <TabsBar tabs={navigationTabs} />
                        </div>
                        <div className="w-full md:w-80">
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

                    <Table
                        headers={tableHeaders}
                        data={currentData}
                        renderRow={(row, index) => (
                            <>
                                <td className="p-4 text-center text-slate-500 text-xs font-bold">
                                    {startIndex + index + 1}
                                </td>
                                <td className="p-4">
                                    <p className="text-white font-bold text-sm tracking-wide">
                                        {row.nama_cabang}
                                    </p>
                                </td>
                                <td className="p-4">
                                    <p className="text-slate-400 text-sm">
                                        {row.alamat_lengkap}
                                    </p>
                                </td>
                                <td className="p-4 text-center">
                                    <Badge variant="danger">
                                        {row.status_approval?.toUpperCase()}
                                    </Badge>
                                </td>
                                <td className="p-4 text-center text-slate-300 text-sm">
                                    {row.created_at
                                        ? new Date(
                                              row.created_at,
                                          ).toLocaleDateString()
                                        : "-"}
                                </td>
                                <td className="p-4 text-center">
                                    <Button
                                        variant="warning"
                                        className="w-auto px-4"
                                        onClick={() =>
                                            router.visit(
                                                `/admin/pengajuan/${row.id_cabang}/detail?from=banned`,
                                            )
                                        }
                                    >
                                        Detail
                                    </Button>
                                </td>
                            </>
                        )}
                    />

                    <Pagination
                        links={paginationLinks}
                        onPageChange={(page) => setCurrentPage(page)}
                        totalItems={filteredData.length}
                        from={startIndex + 1}
                        to={Math.min(startIndex + itemsPerPage, filteredData.length)}
                    />
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>

            <Modal
                isOpen={!!selectedCabang}
                onClose={() => setSelectedCabang(null)}
                title="Detail Pengajuan"
            >
                {/* Isi Modal */}
            </Modal>
        </div>
    );
}
