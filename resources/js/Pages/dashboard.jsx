import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import {
    Users,
    Store,
    MapPin,
    FileText,
    ArrowUpRight,
    MoreHorizontal
} from 'lucide-react';

export default function Dashboard() {
    const { props } = usePage();
    // Data dummy jika dari backend belum dikirim, silakan sesuaikan dengan props asli nantinya
    const stats = [
        { label: 'Total User', value: '1,250', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
        { label: 'Total Toko', value: '48', icon: Store, color: 'text-[#ee7711]', bg: 'bg-[#ee7711]/10' },
        { label: 'Total Cabang', value: '12', icon: MapPin, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
        { label: 'Invoice Dibuat', value: '3,420', icon: FileText, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    ];

    const transactions = [
        { id: 'INV-001', customer: 'Budi Setiadi', store: 'Tech Repair SMG', date: '12 Mei 2026', amount: 'Rp 450.000', status: 'Selesai' },
        { id: 'INV-002', customer: 'Ani Wijaya', store: 'Fixit Cab. Tembalang', date: '14 Mei 2026', amount: 'Rp 1.200.000', status: 'Proses' },
        { id: 'INV-003', customer: 'Riko Gembel', store: 'Gembel Comp', date: '15 Mei 2026', amount: 'Rp 75.000', status: 'Menunggu' },
    ];

    return (
        <div className="flex min-h-screen bg-[#020b17] text-white font-sans">
            <Head title="Dashboard" />

            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto">
                {/* Header Section */}
                <div className="mb-10 flex justify-between items-end">
                    <div>
                        <h1 className="text-2xl font-black mb-2 tracking-tight">Ringkasan Platform</h1>
                        <p className="text-slate-500 text-sm italic">Pantau performa TeknisiKu secara real-time.</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Update Terakhir</p>
                        <p className="text-sm font-mono text-[#ee7711]">15 Mei 2026, 11:45</p>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    {stats.map((stat, index) => (
                        <div key={index} className="bg-[#031225] border border-slate-800 p-6 rounded-3xl shadow-xl hover:border-[#ee7711]/50 transition-all group">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                                    <stat.icon size={24} />
                                </div>
                                <ArrowUpRight size={16} className="text-slate-600 group-hover:text-[#ee7711] transition-colors" />
                            </div>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
                            <h2 className="text-3xl font-black text-white tracking-tighter">{stat.value}</h2>
                        </div>
                    ))}
                </div>

                {/* Table Section: Transaksi Terbaru */}
                <div className="bg-[#031225] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold text-white">Invoice Terbaru</h3>
                            <p className="text-xs text-slate-500 mt-1">Daftar transaksi servis terakhir yang dibuat.</p>
                        </div>
                        <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400">
                            <MoreHorizontal size={20} />
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#020b17]/50">
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">No. Invoice</th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">Pelanggan</th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">Toko / Cabang</th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">Tanggal</th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">Nominal</th>
                                    <th className="p-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50">
                                {transactions.map((trx, idx) => (
                                    <tr key={idx} className="hover:bg-slate-800/30 transition-colors group">
                                        <td className="p-4 font-mono text-sm text-[#ee7711] font-bold">{trx.id}</td>
                                        <td className="p-4">
                                            <p className="text-sm font-bold text-white">{trx.customer}</p>
                                        </td>
                                        <td className="p-4 text-sm text-slate-400">{trx.store}</td>
                                        <td className="p-4 text-sm text-slate-400">{trx.date}</td>
                                        <td className="p-4 text-sm font-black text-white">{trx.amount}</td>
                                        <td className="p-4 text-center">
                                            <span className={`text-[10px] font-black px-3 py-1 rounded-full border ${
                                                trx.status === 'Selesai' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                trx.status === 'Proses' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                                'bg-orange-500/10 text-orange-400 border-orange-500/20'
                                            }`}>
                                                {trx.status.toUpperCase()}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Footer */}
                    <div className="p-4 bg-[#020b17]/30 text-center border-t border-slate-800">
                        <button className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-[#ee7711] transition-colors">
                            Lihat Semua Transaksi
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
