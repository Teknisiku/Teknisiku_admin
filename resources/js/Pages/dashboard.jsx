import React from "react";
import { Head, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import {
    Users,
    Store,
    MapPin,
    FileText,
    ArrowUpRight,
    MoreHorizontal,
    TrendingUp,
} from "lucide-react";

export default function Dashboard() {
    // Mengambil data count yang dikirim dari DashboardController.php
    const {
        totalUsers,
        totalShops,
        totalBranches,
        totalInvoices,
        latestTransactions,
    } = usePage().props;

    // Helper: Formatter Rupiah
    const formatCurrency = (value) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(value);
    };

    // Helper: Waktu Relatif (Contoh: 2 hari yang lalu)
    const getDayDiff = (dateStr) => {
        const now = new Date();
        const trxDate = new Date(dateStr);
        const diffTime = Math.abs(now - trxDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return diffDays === 0 ? "Hari ini" : `${diffDays} hari yang lalu`;
    };

    // Data Statistik untuk Card
    const stats = [
        {
            label: "Total Pengguna",
            value: totalUsers || "0",
            icon: Users,
            color: "text-blue-400",
            bg: "bg-blue-400/10",
        },
        {
            label: "Toko Terdaftar",
            value: totalShops || "0",
            icon: Store,
            color: "text-[#ee7711]",
            bg: "bg-[#ee7711]/10",
        },
        {
            label: "Cabang Aktif",
            value: totalBranches || "0",
            icon: MapPin,
            color: "text-emerald-400",
            bg: "bg-emerald-400/10",
        },
        {
            label: "Total Invoice",
            value: totalInvoices || "0",
            icon: FileText,
            color: "text-purple-400",
            bg: "bg-purple-400/10",
        },
    ];

    return (
        <div className="flex min-h-screen bg-[#020b17] text-white font-sans">
            <Head title="Admin Dashboard" />

            {/* Sidebar Komponen */}
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto">
                {/* Upper Section */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black tracking-tight flex items-center gap-3">
                            Dashboard Utama
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">
                            Pantau metrik utama platform TeknisiKu.
                        </p>
                    </div>

                    <div className="bg-[#031225] border border-slate-800 px-4 py-2 rounded-2xl flex items-center gap-3">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-xs font-mono text-slate-400">
                            Sistem Online:{" "}
                            {new Date().toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </span>
                    </div>
                </div>

                {/* Stat Cards Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="bg-[#031225] border border-slate-800 p-6 rounded-3xl shadow-xl hover:border-[#ee7711]/40 transition-all group relative overflow-hidden"
                        >
                            <div className="flex items-center justify-between mb-4 relative z-10">
                                <div
                                    className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}
                                >
                                    <stat.icon size={22} />
                                </div>
                                <TrendingUp
                                    size={16}
                                    className="text-slate-700"
                                />
                            </div>
                            <div className="relative z-10">
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                    {stat.label}
                                </p>
                                <h2 className="text-3xl font-black text-white tracking-tighter">
                                    {stat.value}
                                </h2>
                            </div>
                            {/* Dekorasi Background */}
                            <div className="absolute -right-4 -bottom-4 opacity-[0.02] text-white group-hover:scale-110 transition-transform">
                                <stat.icon size={100} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Table: Riwayat Transaksi Terbaru */}
                <div className="bg-[#031225] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-[#031225]">
                        <div>
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <div className="w-1 h-5 bg-[#ee7711] rounded-full"></div>
                                Transaksi Terkini
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 italic">
                                Menampilkan 5 aktivitas servis terbaru.
                            </p>
                        </div>
                        <button className="text-[10px] font-black text-[#ee7711] border border-[#ee7711]/30 px-4 py-2 rounded-xl hover:bg-[#ee7711] hover:text-white transition-all uppercase tracking-widest">
                            Export Data
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#020b17]/50">
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                                        Invoice
                                    </th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                                        Pelanggan
                                    </th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                                        Lokasi
                                    </th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                                        Waktu
                                    </th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
                                        Total
                                    </th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 text-center">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {latestTransactions &&
                                latestTransactions.length > 0 ? (
                                    latestTransactions.map((trx, idx) => (
                                        <tr
                                            key={idx}
                                            className="hover:bg-slate-800/20 transition-colors group"
                                        >
                                            <td className="p-4 font-mono text-sm text-[#ee7711] font-bold">
                                                #
                                                {trx.kode_qr
                                                    ?.substring(0, 7)
                                                    .toUpperCase() || "TRX-ERR"}
                                            </td>
                                            <td className="p-4">
                                                <p className="text-sm font-bold text-white uppercase tracking-tight">
                                                    {trx.pengguna?.nama ||
                                                        trx.user_nama ||
                                                        "Anonymous"}
                                                </p>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-1.5 text-slate-400">
                                                    <MapPin
                                                        size={12}
                                                        className="text-slate-600"
                                                    />
                                                    <span className="text-xs">
                                                        {trx.cabang
                                                            ?.nama_cabang ||
                                                            "Pusat"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <div className="text-xs text-slate-300 font-medium">
                                                    {new Date(
                                                        trx.created_at,
                                                    ).toLocaleDateString(
                                                        "id-ID",
                                                    )}
                                                </div>
                                                <div className="text-[10px] text-slate-600 font-bold uppercase italic">
                                                    {getDayDiff(trx.created_at)}
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm font-black text-white">
                                                {formatCurrency(
                                                    trx.total_bayar || 0,
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                <span
                                                    className={`text-[9px] font-black px-3 py-1.5 rounded-lg border ${
                                                        trx.status_servis ===
                                                        "selesai"
                                                            ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20"
                                                            : "bg-orange-500/5 text-orange-400 border-orange-500/20"
                                                    } uppercase tracking-tighter`}
                                                >
                                                    {trx.status_servis ||
                                                        "Pending"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="p-10 text-center text-slate-600 italic text-sm"
                                        >
                                            Belum ada data transaksi untuk
                                            ditampilkan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 bg-[#020b17]/40 text-center border-t border-slate-800">
                        <button className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-[#ee7711] transition-all hover:gap-2 flex items-center justify-center w-full gap-1">
                            Selengkapnya <ArrowUpRight size={14} />
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
