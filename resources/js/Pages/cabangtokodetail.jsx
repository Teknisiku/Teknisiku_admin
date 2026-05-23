import React, { useState } from "react";
import { Link, Head } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import {
    Users,
    Store,
    Star,
    TrendingUp,
    ChevronRight,
    History,
    MessageSquare,
    MapPin,
    Phone,
    Mail,
} from "lucide-react";

export default function DetailCabangToko() {
    const [activeTab, setActiveTab] = useState("jasa");

    // Data Mockup sesuai state proyek TeknisiKu
    const cabang = {
        nama: "Jakarta Service Center - Tebet",
        id_toko: "2d27257d-da97-4d7f-ae19-183...",
        alamat: "Jl. Tebet Raya No. 10B, Jakarta Selatan.",
        telepon: "0812-1122-3344",
        email_cabang: "tebet.center@teknisiku.id",
        status: "VERIFIED",
        rating: 4.8,
        total_review: 124,
        pendapatan_bulan_ini: 15450000,
        teknisi: [
            {
                id_user: "c9902b0d-a94f-4afb-8b63-01fa8a61d449",
                nama: "Budi Santoso",
                email: "budisantoso@gmail.com",
                deskripsi: "SMARTPHONE",
            },
            {
                id_user: "f8213a1b-c22e-4b9d-9e12-88ba2c31e112",
                nama: "Andi Wijaya",
                email: "andiwijaya@gmail.com",
                deskripsi: "LAPTOP & PC",
            },
        ],
        jasa: [
            {
                id_katalog_jasa: "j-01",
                nama: "Ganti LCD iPhone 11",
                harga: 1200000,
                garansi: "7 Hari",
                gambar: "https://via.placeholder.com/80",
            },
            {
                id_katalog_jasa: "j-02",
                nama: "Service Mati Total",
                harga: 500000,
                garansi: "30 Hari",
                gambar: "https://via.placeholder.com/80",
            },
        ],
        produk: [
            {
                id_katalog_produk: "p-01",
                nama: "SSD Samsung 970 EVO Plus",
                harga: 950000,
                stok: 12,
                garansi: "5 Tahun",
                gambar: "https://via.placeholder.com/80",
            },
        ],
        transaksi: [
            {
                id_transaksi: "TRX-001",
                tanggal_order: "2024-05-20 14:20",
                tipe_antrian: "REGULER",
                status_servis: "SELESAI",
                total_bayar: 1200000,
                metode_bayar: "QRIS",
            },
            {
                id_transaksi: "TRX-002",
                tanggal_order: "2024-05-21 09:15",
                tipe_antrian: "PRIORITY",
                status_servis: "PROSES",
                total_bayar: 500000,
                metode_bayar: "TRANSFER",
            },
        ],
        review: [
            {
                id_user: "u1",
                nama: "Rizky Fauzi",
                skor_review: 5,
                komentar_review: "Pengerjaan sangat cepat, teknisinya ramah.",
                created_at: "2 hari yang lalu",
            },
            {
                id_user: "u2",
                nama: "Siti Aminah",
                skor_review: 4,
                komentar_review: "Bagus, tapi antriannya lumayan panjang.",
                created_at: "5 hari yang lalu",
            },
        ],
    };

    return (
        <div className="flex min-h-screen bg-[#020b17] text-slate-400 font-sans">
            <Head title={`Detail ${cabang.nama} - TeknisiKu`} />
            <Sidebar />

            <main className="flex-1 p-6 lg:p-10 overflow-y-auto overflow-x-hidden">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-10">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/admin/daftartoko"
                            className="bg-[#031225] border border-slate-800 p-2.5 rounded-xl hover:bg-slate-800 transition-all shadow-lg group"
                        >
                            <ChevronRight
                                size={20}
                                className="rotate-180 text-white group-hover:-translate-x-0.5 transition-transform"
                            />
                        </Link>
                        <div>
                            <h2 className="text-white text-xl font-black tracking-tighter uppercase leading-none">
                                Manajemen Cabang
                            </h2>
                            <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.3em] mt-1.5 opacity-70">
                                Operasional & Finance
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="bg-[#031225] border border-slate-800 p-4 rounded-2xl flex items-center gap-4 min-w-[200px]">
                            <div className="bg-orange-500/10 p-3 rounded-xl">
                                <TrendingUp
                                    size={20}
                                    className="text-[#ee7711]"
                                />
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                    Revenue (MTD)
                                </p>
                                <p className="text-white text-sm font-black">
                                    Rp{" "}
                                    {cabang.pendapatan_bulan_ini.toLocaleString()}
                                </p>
                            </div>
                        </div>
                        <div className="bg-[#031225] border border-slate-800 p-4 rounded-2xl flex items-center gap-4 min-w-[180px]">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <Star size={20} className="text-blue-400" />
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                    Overall Rating
                                </p>
                                <div className="flex items-center gap-2">
                                    <p className="text-white text-sm font-black">
                                        {cabang.rating}
                                    </p>
                                    <div className="flex gap-0.5">
                                        <Star
                                            size={10}
                                            fill="#ee7711"
                                            className="text-[#ee7711]"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col xl:flex-row gap-8">
                    {/* --- SISI KIRI: PROFIL & KONTAK (BAGIAN YANG DIUBAH) --- */}
                    <div className="w-full xl:w-[350px] space-y-6">
                        {/* Profile Card Simple */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-6 shadow-2xl">
                            <div className="relative mb-6">
                                <div className="w-full h-44 bg-slate-800 rounded-2xl overflow-hidden border border-slate-700/50 flex items-center justify-center bg-gradient-to-br from-slate-800 to-[#031225]">
                                    <Store
                                        size={48}
                                        className="text-slate-700 opacity-20"
                                    />
                                </div>
                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#2563eb] text-white text-[9px] font-black px-5 py-1.5 rounded-full border-[4px] border-[#031225] uppercase tracking-widest shadow-lg">
                                    CABANG
                                </div>
                            </div>
                            <div className="text-center">
                                <h3 className="text-white text-[16px] font-black uppercase tracking-tight leading-snug">
                                    {cabang.nama}
                                </h3>
                                <p className="text-slate-700 text-[9px] font-bold tracking-tight mt-2 italic truncate">
                                    ID: {cabang.id_toko}
                                </p>
                                <div className="mt-4 flex items-center justify-center gap-2.5 text-[#00e676] text-[10px] font-black uppercase tracking-[0.15em]">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] animate-pulse"></div>
                                    {cabang.status}
                                </div>
                            </div>
                        </div>

                        {/* Contact Info dengan Ikon Logo (Simple) */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-7 shadow-xl">
                            <h4 className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                                Informasi Kontak
                            </h4>
                            <div className="space-y-6 text-[11px] font-bold">
                                <div className="flex items-start gap-4">
                                    <div className="bg-blue-500/5 p-2.5 rounded-xl border border-slate-800/50">
                                        <MapPin
                                            size={16}
                                            className="text-blue-400"
                                        />
                                    </div>
                                    <p className="text-slate-200 leading-relaxed pt-1">
                                        {cabang.alamat}
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="bg-[#ee7711]/5 p-2.5 rounded-xl border border-slate-800/50">
                                        <Phone
                                            size={16}
                                            className="text-[#ee7711]"
                                        />
                                    </div>
                                    <p className="text-slate-200 tracking-wider">
                                        {cabang.telepon}
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="bg-purple-500/5 p-2.5 rounded-xl border border-slate-800/50">
                                        <Mail
                                            size={16}
                                            className="text-purple-400"
                                        />
                                    </div>
                                    <p className="text-slate-400 font-medium truncate">
                                        {cabang.email_cabang}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sisi Kanan: Konten Dinamis */}
                    <div className="flex-1 space-y-8">
                        {/* Teknisi Section */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-8 shadow-2xl">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <Users
                                        size={18}
                                        className="text-[#ee7711]"
                                    />
                                    <h4 className="text-white text-[12px] font-black uppercase tracking-[0.2em]">
                                        Teknisi Terdaftar
                                    </h4>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {cabang.teknisi.map((t) => (
                                    <div
                                        key={t.id_user}
                                        className="flex items-center justify-between p-5 bg-[#020b17]/40 border border-slate-800/60 rounded-2xl group hover:border-[#ee7711]/40 transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-white text-base font-black">
                                                {t.nama.charAt(0)}
                                            </div>
                                            <div className="overflow-hidden">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <p className="text-white text-[12px] font-black uppercase truncate">
                                                        {t.nama}
                                                    </p>
                                                    <span className="text-[8px] font-black text-[#ee7711] bg-[#ee7711]/5 px-1.5 rounded uppercase">
                                                        {t.deskripsi}
                                                    </span>
                                                </div>
                                                <p className="text-slate-600 text-[10px] font-medium truncate">
                                                    {t.email}
                                                </p>
                                            </div>
                                        </div>
                                        <button className="text-[9px] font-black text-[#ee7711] p-2 rounded-lg border border-[#ee7711]/10 uppercase">
                                            PROFIL
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Transaksi Section */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-8 shadow-2xl">
                            <div className="flex items-center gap-3 mb-8">
                                <History size={18} className="text-blue-400" />
                                <h4 className="text-white text-[12px] font-black uppercase tracking-[0.2em]">
                                    Daftar Transaksi Terbaru
                                </h4>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-separate border-spacing-y-3">
                                    <thead>
                                        <tr className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                                            <th className="px-4 pb-2">
                                                ID Transaksi
                                            </th>
                                            <th className="px-4 pb-2">
                                                Tgl Order
                                            </th>
                                            <th className="px-4 pb-2">
                                                Layanan
                                            </th>
                                            <th className="px-4 pb-2">Total</th>
                                            <th className="px-4 pb-2">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-[11px] font-bold">
                                        {cabang.transaksi.map((trx) => (
                                            <tr
                                                key={trx.id_transaksi}
                                                className="bg-[#020b17]/50 rounded-2xl border border-slate-800 hover:bg-slate-800/40 transition-colors"
                                            >
                                                <td className="px-4 py-4 text-white rounded-l-2xl">
                                                    {trx.id_transaksi}
                                                </td>
                                                <td className="px-4 py-4 text-slate-500">
                                                    {trx.tanggal_order}
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className="px-2 py-1 bg-slate-800 rounded text-[9px] uppercase">
                                                        {trx.tipe_antrian}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-[#ee7711]">
                                                    Rp{" "}
                                                    {trx.total_bayar.toLocaleString()}
                                                </td>
                                                <td className="px-4 py-4 rounded-r-2xl">
                                                    <span
                                                        className={`px-2 py-1 rounded text-[8px] font-black ${trx.status_servis === "SELESAI" ? "bg-[#00e676]/10 text-[#00e676]" : "bg-orange-500/10 text-orange-400"}`}
                                                    >
                                                        {trx.status_servis}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Inventory Tabs */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-8 shadow-2xl">
                            <div className="flex gap-8 border-b border-slate-800/50 pb-5 mb-8">
                                {["jasa", "produk"].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === tab ? "text-[#ee7711]" : "text-slate-600 hover:text-slate-300"}`}
                                    >
                                        {tab === "jasa"
                                            ? "Layanan Jasa"
                                            : "Katalog Produk"}
                                        {activeTab === tab && (
                                            <div className="absolute -bottom-[21px] left-0 w-full h-[3px] bg-[#ee7711] rounded-full"></div>
                                        )}
                                    </button>
                                ))}
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                {(activeTab === "jasa"
                                    ? cabang.jasa
                                    : cabang.produk
                                ).map((item) => (
                                    <div
                                        key={
                                            item.id_katalog_jasa ||
                                            item.id_katalog_produk
                                        }
                                        className="flex justify-between items-center p-5 bg-[#020b17]/30 border border-slate-800 rounded-3xl group"
                                    >
                                        <div className="flex-1 pr-4">
                                            <h5 className="text-slate-200 text-[12px] font-black uppercase tracking-tight mb-3">
                                                {item.nama}
                                            </h5>
                                            <div className="flex gap-5">
                                                <div className="space-y-1">
                                                    <p className="text-slate-600 text-[8px] font-black uppercase">
                                                        Harga
                                                    </p>
                                                    <p className="text-[#ee7711] text-[12px] font-black">
                                                        Rp{" "}
                                                        {item.harga.toLocaleString()}
                                                    </p>
                                                </div>
                                                <div className="border-l border-slate-800 pl-5 space-y-1">
                                                    <p className="text-slate-600 text-[8px] font-black uppercase">
                                                        Garansi
                                                    </p>
                                                    <p className="text-slate-300 text-[10px] font-bold uppercase">
                                                        {item.garansi}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-700/50 bg-slate-800 flex items-center justify-center">
                                            <img
                                                src={item.gambar}
                                                alt="item"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Review Section */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-8 shadow-2xl">
                            <div className="flex items-center gap-3 mb-8">
                                <MessageSquare
                                    size={18}
                                    className="text-[#00e676]"
                                />
                                <h4 className="text-white text-[12px] font-black uppercase tracking-[0.2em]">
                                    Review Pelanggan
                                </h4>
                            </div>
                            <div className="space-y-4">
                                {cabang.review.map((rev) => (
                                    <div
                                        key={rev.id_user}
                                        className="p-6 bg-[#020b17]/40 border border-slate-800 rounded-3xl"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-black text-white">
                                                    {rev.nama.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-white text-[11px] font-black uppercase">
                                                        {rev.nama}
                                                    </p>
                                                    <p className="text-slate-600 text-[9px] font-bold">
                                                        {rev.created_at}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 bg-orange-500/10 px-2 py-1 rounded-lg">
                                                <Star
                                                    size={10}
                                                    fill="#ee7711"
                                                    className="text-[#ee7711]"
                                                />
                                                <span className="text-[#ee7711] text-[10px] font-black">
                                                    {rev.skor_review}.0
                                                </span>
                                            </div>
                                        </div>
                                        <p className="text-slate-400 text-[11px] italic leading-relaxed">
                                            "{rev.komentar_review}"
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <footer className="mt-16 text-center border-t border-slate-800/50 pt-8 opacity-40">
                    <p className="text-slate-700 text-[9px] font-black uppercase tracking-[0.6em]">
                        © 2026 TEKNISIKU CORE SYSTEM • ALL RIGHTS RESERVED
                    </p>
                </footer>
            </main>
        </div>
    );
}
