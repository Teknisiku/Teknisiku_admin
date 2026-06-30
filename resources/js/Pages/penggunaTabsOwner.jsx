import React, { useState, useMemo } from "react";
import { usePage, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Header from "@/Components/Header";
import SearchBar from "@/Components/SearchBar";
import Table from "@/Components/Table";
import TabsBar from "@/Components/TabsBar";
import Pagination from "@/Components/Pagination";
import Badge from "@/Components/Badge";
import Copyright from "@/Components/Copyright";
import { Eye } from "lucide-react";
import Button from "@/Components/Button";

export default function PenggunaTabsOwner({
    usersFromBackend = [],
    Admin = 0,
    Pengguna = 0,
    Teknisi = 0,
    Owner = 0,
}) {
    const { url } = usePage();
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const filteredData = useMemo(() => {
        return usersFromBackend.filter((row) => {
            const nama  = (row.nama ?? "").toLowerCase();
            const email = (row.email ?? "").toLowerCase();
            return nama.includes(searchQuery.toLowerCase()) || email.includes(searchQuery.toLowerCase());
        });
    }, [usersFromBackend, searchQuery]);

    // PAGINATION LOGIC
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentData = filteredData.slice(
        startIndex,
        startIndex + itemsPerPage,
    );

    const paginationLinks = useMemo(() => {
        const links = [];
        links.push({
            label: "&laquo; Previous",
            active: false,
            page: currentPage > 1 ? currentPage - 1 : undefined,
            url: currentPage > 1 ? "#" : null,
        });

        for (let i = 1; i <= totalPages; i++) {
            links.push({
                label: i.toString(),
                active: i === currentPage,
                page: i,
                url: "#",
            });
        }

        links.push({
            label: "Next &raquo;",
            active: false,
            page: currentPage < totalPages ? currentPage + 1 : undefined,
            url: currentPage < totalPages ? "#" : null,
        });

        return links;
    }, [currentPage, totalPages]);

    const navigationTabs = [
        {
            label: "Admin",
            href: "/admin/pengguna/admin",
            count: Admin ?? 0,
            isActive: url === "/admin/pengguna/admin",
        },
        {
            label: "Pengguna",
            href: "/admin/pengguna/user",
            count: Pengguna ?? 0,
            isActive: url === "/admin/pengguna/user",
        },
        {
            label: "Teknisi",
            href: "/admin/pengguna/teknisi",
            count: Teknisi ?? 0,
            isActive: url === "/admin/pengguna/teknisi",
        },
        {
            label: "Owner",
            href: "/admin/pengguna/owner",
            count: Owner ?? 0,
            isActive: url === "/admin/pengguna/owner",
        },
    ];

    const handleDetail = (row) => {
        const targetId = row.id_user;
        if (!targetId) return;
        router.visit(`/admin/pengguna/owner/${targetId}/detail`, {
            method: 'get',
            data: { ownerJson: JSON.stringify(row) },
        });
    };

    const tableHeaders = [
        { name: "NO", align: "center", width: "5%" },
        { name: "FOTO", align: "center", width: "10%" },
        { name: "NAMA & EMAIL", align: "left", width: "30%" },
        { name: "CABANG", align: "center", width: "25%" },
        { name: "VERIFIKASI", align: "center", width: "15%" },
        { name: "AKSI", align: "center", width: "15%" },
    ];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Manajemen Pengguna"
                        subtitle="Kelola seluruh akun pelanggan dan teknisi dalam sistem."
                        backRoute={null}
                    />

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                        <div className="flex-1">
                            <TabsBar tabs={navigationTabs} />
                        </div>

                        <div className="w-full md:w-80">
                            <SearchBar
                                value={searchQuery}
                                onChange={(val) => {
                                    setSearchQuery(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="Cari nama atau email..."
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
                                    <div className="flex justify-center">
                                        {row.gambar_profile ? (
                                            <img
                                                src={row.gambar_profile}
                                                alt={row.nama}
                                                className="w-10 h-10 rounded-xl object-cover border border-slate-700 shadow-md"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-sm text-white font-bold shadow-inner border border-slate-700">
                                                {(row.nama ?? "?").charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                </td>

                                <td className="p-4">
                                    <div>
                                        <p className="text-white font-bold text-sm tracking-wide">
                                            {row.nama}
                                        </p>
                                        <p className="text-slate-500 text-xs mt-0.5">
                                            {row.email}
                                        </p>
                                    </div>
                                </td>

                                <td className="p-4 text-center text-xs">
                                    {Array.isArray(row.daftar_cabang) && row.daftar_cabang.length > 0 ? (
                                        <div className="flex flex-wrap justify-center gap-1.5 max-w-xs mx-auto">
                                            {row.daftar_cabang.map((cabang, idx) => (
                                                <span key={idx} className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded font-medium border border-slate-700">
                                                    {cabang}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-white font-bold tracking-tight">
                                            {row.nama_cabang ?? row.cabang_nama ?? row.cabang ?? "—"}
                                        </p>
                                    )}
                                </td>

                                <td className="p-4 text-center">
                                    <div className={`flex items-center justify-center gap-2 ${
                                        row.is_verified ? "text-[#00e676]" : "text-yellow-400"
                                    }`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${
                                            row.is_verified
                                                ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                : "bg-yellow-400"
                                        }`}></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                            {row.is_verified ? "VERIFIED" : "PENDING"}
                                        </span>
                                    </div>
                                </td>

                                <td className="p-4 text-center">
                                    <Button
                                        onClick={() => handleDetail(row)}
                                        variant="warning"
                                        icon={Eye}
                                        className="w-auto px-4"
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
        </div>
    );
}