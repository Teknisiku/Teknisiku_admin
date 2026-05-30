import React from "react";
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
    Calendar,
    ArrowRight,
} from "lucide-react";
import Header from "@/Components/Header";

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

    return (
        <div className="flex min-h-screen bg-[#020b17] text-slate-300">
            <Head title="Dashboard Utama" />
            <Sidebar />

            <main className="flex-1 p-8 space-y-8 overflow-y-auto">
                {/* Header Section sesuai SS */}

                <Header
                    title="Dashboard Utama"
                    subtitle="Pantau metrik utama platform TeknisiKu."
                    backRoute={null}
                />

                {/* 1. Stat Cards - Gaya TeknisiKu */}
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
                            {/* Decorative Sparkline Lookalike */}
                            <Activity
                                size={80}
                                className="absolute -right-4 -bottom-4 text-white opacity-[0.02] -rotate-12"
                            />
                        </div>
                    ))}
                </div>

                {/* 2. Charts Section - Clean Modern */}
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

                {/* 3. Recent Activity - Sesuai SS Tabel */}
                <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] overflow-hidden shadow-xl">
                    <div className="p-6 border-b border-slate-800/50 flex justify-between items-center">
                        <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic">
                            <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                            Transaksi Terkini
                        </h3>
                        <button className="bg-[#ee7711]/10 text-[#ee7711] border border-[#ee7711]/20 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tighter hover:bg-[#ee7711] hover:text-white transition-all">
                            EXPORT DATA
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                                    <th className="px-8 py-4">Invoice</th>
                                    <th className="px-8 py-4">Pelanggan</th>
                                    <th className="px-8 py-4">Lokasi</th>
                                    <th className="px-8 py-4">Total</th>
                                    <th className="px-8 py-4 text-center">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/30">
                                {latestTransactions?.length > 0 ? (
                                    latestTransactions.map((trx, idx) => (
                                        <tr
                                            key={idx}
                                            className="hover:bg-white/5 transition-colors group"
                                        >
                                            <td className="px-8 py-5">
                                                <span className="text-xs font-black text-[#ee7711]">
                                                    #{trx.kode_qr || "BAUBEWB"}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <p className="text-xs font-medium text-white tracking-tighter">
                                                    {trx.pengguna?.nama ||
                                                        "RIKO GEMBEL"}
                                                </p>
                                            </td>
                                            <td className="px-8 py-5 flex items-center gap-2 text-slate-500">
                                                <MapPin size={12} />
                                                <span className="text-[10px] font-bold">
                                                    {trx.cabang?.nama_cabang ||
                                                        "Apple Center Tembalang"}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className="text-xs font-black text-white tracking-tight">
                                                    {formatCurrency(
                                                        trx.total_bayar ||
                                                            1500000,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 text-center">
                                                <span className="bg-[#ee7711]/10 text-[#ee7711] border border-[#ee7711]/20 px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-tighter">
                                                    DALAM ANTRIAN
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="py-20 text-center text-slate-600 italic text-xs"
                                        >
                                            Belum ada data transaksi untuk
                                            ditampilkan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
