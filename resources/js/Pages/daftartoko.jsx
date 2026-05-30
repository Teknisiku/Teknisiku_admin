import React, { useState, useMemo } from 'react';
import { usePage, router } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import SearchBar from '@/Components/SearchBar';
import DataNotFound from '@/Components/DataNotFound';
import Badge from "@/Components/Badge";
import Button from "@/Components/Button";
import Header from "@/Components/Header";
import Table from "@/Components/Table";
import Pagination from "@/Components/Pagination";
import Copyright from "@/Components/Copyright";

export default function Cabang() {
    const { props } = usePage();

    // Menangkap data user untuk Sidebar dan daftarToko untuk isi tabel
    const user = props.user;
    const tokos = props.daftarToko || [];

    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Memfilter data toko berdasarkan pencarian kata kunci nama, deskripsi, atau owner
    const filteredToko = useMemo(() => {
        return tokos.filter((toko) =>
            (toko.nama_toko || '').toLowerCase().includes(search.toLowerCase()) ||
            (toko.deskripsi || '').toLowerCase().includes(search.toLowerCase()) ||
            (toko.nama_owner_toko || '').toLowerCase().includes(search.toLowerCase()) ||
            (toko.id_owner_toko || '').toLowerCase().includes(search.toLowerCase())
        );
    }, [tokos, search]);

    const totalPages = Math.ceil(filteredToko.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentData = filteredToko.slice(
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
        { name: "NAMA TOKO", align: "left", width: "20%" },
        { name: "NAMA OWNER", align: "left", width: "15%" },
        { name: "DESKRIPSI", align: "left", width: "25%" },
        { name: "JUMLAH CABANG", align: "center", width: "10%" },
        { name: "STATUS", align: "center", width: "10%" },
        { name: "AKSI", align: "center", width: "15%" },
    ];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar user={user} />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Daftar Toko & Cabang"
                        subtitle="Manajemen seluruh mitra teknisi yang telah terverifikasi di sistem TeknisiKu."
                        backRoute={null}
                    />

                    <div className="flex flex-col md:flex-row md:items-center justify-end gap-4 mb-6">
                        <div className="w-full md:w-80">
                            <SearchBar
                                value={search}
                                onChange={(val) => {
                                    setSearch(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="Cari toko atau owner..."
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
                                        {row.nama_toko}
                                    </p>
                                    <p className="text-slate-500 text-[10px] truncate max-w-[250px]">
                                        ID: {row.id_toko}
                                    </p>
                                </td>

                                <td className="p-4">
                                    <p className="text-slate-300 font-bold text-sm">
                                        {row.nama_owner_toko}
                                    </p>
                                    {row.id_owner_toko && (
                                        <p className="text-slate-500 text-[10px] truncate max-w-[150px]">
                                            ID: {row.id_owner_toko}
                                        </p>
                                    )}
                                </td>

                                <td className="p-4 text-slate-400 text-[11px] max-w-[180px] truncate">
                                    {row.deskripsi}
                                </td>

                                <td className="p-4 text-center">
                                    <Badge variant="primary">
                                        {row.total_cabang ?? 0} Cabang
                                    </Badge>
                                </td>

                                <td className="p-4 text-center">
                                    <Badge variant="success">
                                        Aktif
                                    </Badge>
                                </td>

                                <td className="p-4 text-center">
                                    <Button
                                        variant="warning"
                                        className="w-auto px-4"
                                        onClick={() =>
                                            router.visit(`/admin/cabangtoko?id_toko=${row.id_toko}`)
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
                        totalItems={filteredToko.length}
                        from={startIndex + 1}
                        to={Math.min(startIndex + itemsPerPage, filteredToko.length)}
                    />
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>
        </div>
    );
}
