import React, { useState } from "react";
import { Head, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import {
    Users,
    Store,
    MapPin,
    FileText,
    Activity,
    TrendingUp,
} from "lucide-react";
import Header from "@/Components/Header";
import Table from "@/Components/Table";
import SearchBar from "@/Components/SearchBar";
import Pagination from "@/Components/Pagination";
import Copyright from "@/Components/Copyright";
import Badge from "@/Components/Badge";

export default function Dashboard() {
    const {
        totalUsers,
        totalShops,
        totalBranches,
        totalInvoices,
        latestTransactions,
        growthData,
        roleData,
    } = usePage().props;

    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(value);
    };

    const stats = [
        {
            label: "TOTAL PENGGUNA",
            value: totalUsers || "0",
            icon: Users,
            color: "text-blue-400",
            bg: "bg-blue-400/10",
        },
        {
            label: "TOKO TERDAFTAR",
            value: totalShops || "0",
            icon: Store,
            color: "text-[#ee7711]",
            bg: "bg-[#ee7711]/10",
        },
        {
            label: "CABANG AKTIF",
            value: totalBranches || "0",
            icon: MapPin,
            color: "text-emerald-400",
            bg: "bg-emerald-400/10",
        },
        {
            label: "TOTAL INVOICE",
            value: totalInvoices || "0",
            icon: FileText,
            color: "text-purple-400",
            bg: "bg-purple-400/10",
        },
    ];

    const filteredTransactions = latestTransactions?.filter((trx) =>
        trx.kode_qr?.toLowerCase().includes(search.toLowerCase()) ||
        trx.pengguna?.nama?.toLowerCase().includes(search.toLowerCase()) ||
        trx.cabang?.nama_cabang?.toLowerCase().includes(search.toLowerCase())
    ) || [];

    // Pagination Logic
    const totalItems = filteredTransactions.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    // Construct Manual Links for Pagination Component
    const paginationLinks = [];
    paginationLinks.push({
        url: null,
        label: "&laquo; Previous",
        active: false,
        page: currentPage > 1 ? currentPage - 1 : undefined,
    });

    for (let i = 1; i <= totalPages; i++) {
        paginationLinks.push({
            url: null,
            label: i.toString(),
            active: i === currentPage,
            page: i,
        });
    }

    paginationLinks.push({
        url: null,
        label: "Next &raquo;",
        active: false,
        page: currentPage < totalPages ? currentPage + 1 : undefined,
    });

    const tableHeaders = [
        { name: "Invoice", width: "20%" },
        { name: "Pelanggan", width: "25%" },
        { name: "Lokasi", width: "25%" },
        { name: "Total", width: "15%" },
        { name: "Status", align: "center", width: "15%" },
    ];

    return (
        <div className="flex min-h-screen bg-[#020b17] text-slate-300">
            <Head title="Dashboard Utama" />
            <Sidebar />

            <main className="flex-1 p-8 space-y-8 overflow-y-auto">
                <Header
                    title="Dashboard Utama"
                    subtitle="Pantau metrik utama platform TeknisiKu."
                    backRoute={null}
                />

                {/* 1. Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((stat, i) => (
                        <div
                            key={i}
                            className="bg-[#031225] border border-slate-800/60 p-6 rounded-[24px] relative overflow-hidden hover:border-slate-700 transition-all shadow-lg"
                        >
                            <div className="relative z-10">
                                <div
                                    className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4 border border-white/5`}
                                >
                                    <stat.icon size={20} />
                                </div>
                                <p className="text-[10px] font-black text-slate-500 tracking-[0.1em]">
                                    {stat.label}
                                </p>
                                <h2 className="text-3xl font-black text-white mt-1 tracking-tighter tabular-nums">
                                    {stat.value}
                                </h2>
                            </div>
                            <Activity
                                size={80}
                                className="absolute -right-4 -bottom-4 text-white opacity-[0.02] -rotate-12"
                            />
                        </div>
                    ))}
                </div>

                {/* 2. Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#031225] border border-slate-800/60 p-6 rounded-[28px] shadow-xl">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <TrendingUp size={14} className="text-[#ee7711]" />{" "}
                            Grafik Pertumbuhan
                        </h3>
                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={growthData || []}>
                                    <defs>
                                        <linearGradient
                                            id="lineColor"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#ee7711"
                                                stopOpacity={0.2}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#ee7711"
                                                stopOpacity={0}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: "#64748b",
                                            fontSize: 10,
                                            fontWeight: "bold",
                                        }}
                                        dy={10}
                                    />
                                    <YAxis hide domain={["auto", "auto"]} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#020b17",
                                            border: "1px solid #1e293b",
                                            borderRadius: "12px",
                                            color: "#fff",
                                        }}
                                        itemStyle={{
                                            color: "#ee7711",
                                            fontSize: "12px",
                                            fontWeight: "bold",
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#ee7711"
                                        strokeWidth={3}
                                        fill="url(#lineColor)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-[#031225] border border-slate-800/60 p-6 rounded-[28px] shadow-xl flex flex-col items-center">
                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest self-start mb-4">
                            User Segments
                        </h3>
                        <div className="h-[180px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={roleData || []}
                                        innerRadius={60}
                                        outerRadius={85}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {(roleData || []).map(
                                            (entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.color}
                                                />
                                            ),
                                        )}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="w-full space-y-3 mt-4">
                            {(roleData || []).map((r, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-tighter text-slate-400">
                                        <div
                                            className="w-2 h-2 rounded-full"
                                            style={{ backgroundColor: r.color }}
                                        />
                                        {r.name}
                                    </div>
                                    <span className="text-sm font-black text-white">
                                        {r.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 3. Recent Activity */}
                <div className="space-y-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic">
                            <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                            Transaksi Terkini
                        </h3>
                        <div className="w-full md:w-72">
                            <SearchBar
                                value={search}
                                onChange={(val) => {
                                    setSearch(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="Cari invoice atau pelanggan..."
                            />
                        </div>
                    </div>

                    <Table
                        headers={tableHeaders}
                        data={currentItems}
                        renderRow={(trx, idx) => (
                            <>
                                <td className="px-4 py-5">
                                    <span className="text-xs font-black text-[#ee7711]">
                                        #{trx.kode_qr || "BAUBEWB"}
                                    </span>
                                </td>
                                <td className="px-4 py-5">
                                    <p className="text-xs font-medium text-white tracking-tighter">
                                        {trx.pengguna?.nama || "RIKO GEMBEL"}
                                    </p>
                                </td>
                                <td className="px-4 py-5">
                                    <div className="flex items-center gap-2 text-slate-500">
                                        <MapPin size={12} />
                                        <span className="text-[10px] font-bold">
                                            {trx.cabang?.nama_cabang ||
                                                "Apple Center Tembalang"}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-5">
                                    <span className="text-xs font-black text-white tracking-tight">
                                        {formatCurrency(trx.total_bayar || 1500000)}
                                    </span>
                                </td>
                                <td className="px-4 py-5 text-center">
                                    {(() => {
                                        const status = trx.status_servis?.toLowerCase() || "unknown";
                                        let variant = "primary";

                                        if (["selesai", "sudah diambil"].includes(status)) {
                                            variant = "success";
                                        } else if (["sedang dikerjakan", "menunggu konfirmasi", "verifikasi_perubahan"].includes(status)) {
                                            variant = "warning";
                                        } else if (["dibatalkan", "gagal"].includes(status)) {
                                            variant = "danger";
                                        } else if (["dalam antrian"].includes(status)) {
                                            variant = "primary";
                                        }

                                        return (
                                            <Badge variant={variant}>
                                                {trx.status_servis || "MENUNGGU"}
                                            </Badge>
                                        );
                                    })()}
                                </td>
                            </>
                        )}
                    />

                    {totalItems > itemsPerPage && (
                        <Pagination
                            links={paginationLinks}
                            onPageChange={handlePageChange}
                            totalItems={totalItems}
                            from={indexOfFirstItem + 1}
                            to={Math.min(indexOfLastItem, totalItems)}
                        />
                    )}
                </div>

                <Copyright />
            </main>
        </div>
    );
}
