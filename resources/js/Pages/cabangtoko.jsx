import React, { useState, useMemo, useEffect } from "react";
import { Head, usePage, router } from "@inertiajs/react";
import axios from "axios";

import Sidebar from "@/Components/Sidebar";
import Header from "@/Components/Header";
import SearchBar from "@/Components/SearchBar";
import Table from "@/Components/Table";
import Pagination from "@/Components/Pagination";
import Badge from "@/Components/Badge";
import Button from "@/Components/Button";
import Copyright from "@/Components/Copyright";
import { Eye, MapPin, Users, FilterX, ArrowUpRight } from "lucide-react";

export default function CabangToko() {
    // Props dari Laravel/Inertia
    const { props } = usePage();
    const { daftarCabang = [], id_toko = "", error = null } = props;
    const token = props.auth?.token;

    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [statusMap, setStatusMap] = useState({});
    const itemsPerPage = 10;

    // Fetch status buka/tutup untuk setiap cabang
    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:3000/api/jam_operasional/status",
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                const data = response.data || [];
                const map = {};
                data.forEach((item) => {
                    map[item.id_cabang] = item;
                });
                setStatusMap(map);
            } catch (err) {
                console.error("Failed to fetch status:", err);
            }
        };

        if (token) {
            fetchStatus();
            // Refresh status every minute
            const interval = setInterval(fetchStatus, 60000);
            return () => clearInterval(interval);
        }
    }, [token]);

    // Filter pencarian frontend
    const filteredCabang = useMemo(() => {
        return daftarCabang.filter((cabang) => {
            return (
                (cabang.nama_cabang || "")
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                (cabang.alamat_lengkap || "")
                    .toLowerCase()
                    .includes(search.toLowerCase())
            );
        });
    }, [daftarCabang, search]);

    // PAGINATION LOGIC
    const totalPages = Math.ceil(filteredCabang.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentData = filteredCabang.slice(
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
        { name: "NAMA CABANG", align: "left", width: "30%" },
        { name: "ALAMAT", align: "left", width: "30%" },
        { name: "TEKNISI", align: "center", width: "10%" },
        { name: "STATUS", align: "center", width: "10%" },
        { name: "AKSI", align: "center", width: "15%" },
    ];

    const handleDetail = (idCabang) => {
        router.visit(`/admin/cabangtoko/${idCabang}/detail`);
    };

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Head title="Manajemen Cabang Toko" />
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <div className="flex items-start justify-between">
                        <Header
                            title="Daftar Cabang Toko"
                            subtitle={
                                id_toko
                                    ? "Menampilkan daftar cabang berdasarkan toko induk terpilih."
                                    : "Manajemen seluruh cabang toko mitra yang terdaftar."
                            }
                            backRoute="/admin/daftartoko"
                        />

                        {id_toko && (
                            <div className="w-auto">
                                <Button
                                    variant="warning"
                                    icon={FilterX}
                                    onClick={() =>
                                        router.visit("/admin/cabangtoko")
                                    }
                                    className="px-6"
                                >
                                    Lihat Semua Cabang
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4">
                            <span className="text-red-400 text-sm font-bold">
                                {error}
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row md:items-center justify-end gap-4 mb-6">
                        <div className="w-full md:w-80">
                            <SearchBar
                                value={search}
                                onChange={(val) => {
                                    setSearch(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="Cari cabang atau alamat..."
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
                                    <div className="flex items-center gap-3">
                                        <p className="text-white font-bold text-sm tracking-wide">
                                            {row.nama_cabang || "-"}
                                        </p>
                                        {statusMap[row.id_cabang] && (
                                            <Badge
                                                variant={
                                                    statusMap[row.id_cabang].is_open
                                                        ? "success"
                                                        : "danger"
                                                }
                                            >
                                                {statusMap[row.id_cabang].is_open
                                                    ? "BUKA"
                                                    : "TUTUP"}
                                            </Badge>
                                        )}
                                        
                                        {row.id_toko && (
                                            <button
                                                onClick={() =>
                                                    router.visit(
                                                        `/admin/cabangtoko?id_toko=${row.id_toko}`,
                                                    )
                                                }
                                                className="text-slate-500 text-[10px] mt-0.5 hover:text-[#ee7711] transition-colors flex items-center gap-1 group"
                                            >
                                                ID Toko: {row.id_toko}
                                                <ArrowUpRight
                                                    size={8}
                                                    className="opacity-0 group-hover:opacity-100 transition-all"
                                                />
                                            </button>
                                        )}
                                    </div>
                                </td>

                                <td className="p-4">
                                    <div className="flex items-start gap-2 max-w-[300px]">
                                        <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                                            {row.alamat_lengkap || "-"}
                                        </p>
                                    </div>
                                </td>

                                <td className="p-4 text-center">
                                    <Badge variant="primary" icon={Users}>
                                        {row.total_teknisi || 0} ORANG
                                    </Badge>
                                </td>

                                <td className="p-4 text-center">
                                    {String(
                                        row.status_approval || "",
                                    ).toLowerCase() === "banned" ? (
                                        <Badge variant="danger">BANNED</Badge>
                                    ) : String(
                                          row.status_approval || "",
                                      ).toLowerCase() === "pending" ? (
                                        <Badge variant="warning">PENDING</Badge>
                                    ) : (
                                        <Badge variant="success">AKTIF</Badge>
                                    )}
                                </td>

                                <td className="p-4 text-center">
                                    <Button
                                        onClick={() =>
                                            handleDetail(row.id_cabang)
                                        }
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
                        totalItems={filteredCabang.length}
                        from={startIndex + 1}
                        to={Math.min(
                            startIndex + itemsPerPage,
                            filteredCabang.length,
                        )}
                    />
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>
        </div>
    );
}
