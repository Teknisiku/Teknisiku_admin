import React, { useState } from "react";
import { Link, Head } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Header from "@/Components/Header";
import Badge from "@/Components/Badge";
import Copyright from "@/Components/Copyright";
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
    Globe,
    ExternalLink,
    Briefcase,
    Calendar,
    ArrowUpRight,
    ShoppingBag,
    Wrench,
    Info,
    Package,
    User
} from "lucide-react";

export default function DetailCabangToko({ cabang }) {
    const [activeTab, setActiveTab] = useState("jasa");

    // Jika data cabang belum ada, tampilkan loading atau null
    if (!cabang) {
        return (
            <div className="flex min-h-screen bg-[#020b17] items-center justify-center">
                <p className="text-slate-500 font-black animate-pulse uppercase tracking-[0.3em]">Memuat Data Cabang...</p>
            </div>
        );
    }

    // Data operasional dipastikan ada dari prop cabang
    const teknisi = cabang.teknisi || [];
    const jasa = cabang.jasa || [];
    const produk = cabang.produk || [];
    const transaksi = cabang.transaksi || [];
    const review = cabang.review || [];

    // Tentukan route kembali yang cerdas (Kembali ke filter toko jika ada)
    const backRoute = cabang?.id_toko
        ? `/admin/cabangtoko?id_toko=${cabang.id_toko}`
        : "/admin/cabangtoko";

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    return (
        <div className="flex min-h-screen bg-[#020b17] font-sans">
            <Head title={`Detail ${cabang.nama} - TeknisiKu`} />
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Manajemen Cabang"
                        subtitle="Pantau operasional, performa teknisi, dan transaksi cabang mitra."
                        backRoute={backRoute}
                    />

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                        {/* ── KOLOM KIRI: PROFIL & KONTAK ── */}
                        <div className="xl:col-span-1 space-y-6">
                            {/* Card Profil Utama (REDESIGNED matching pengajuanDetail style) */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-6 shadow-2xl relative overflow-hidden group">
                                <div className="w-full h-48 bg-slate-800 rounded-2xl mb-6 overflow-hidden border border-slate-700/50 relative">
                                    {cabang.gambar && cabang.gambar !== '-' ? (
                                        <img src={cabang.gambar} alt={cabang.nama} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-[#031225]">
                                            <Store size={48} className="text-slate-700 opacity-20" />
                                        </div>
                                    )}
                                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#2563eb] text-white text-[9px] font-black px-5 py-1.5 rounded-full border-[4px] border-[#031225] uppercase tracking-widest shadow-lg">
                                        Cabang {cabang.status}
                                    </div>
                                </div>

                                <h2 className="text-xl font-black text-white mb-1 text-center tracking-tight">{cabang.nama}</h2>
                                {cabang.nama_toko && (
                                    <p className="text-[#ee7711] text-xs font-bold mb-6 flex items-center gap-2 tracking-wide">
                                        <Store size={14} /> {cabang.nama_toko}
                                    </p>
                                )}

                                <div className="mt-4 flex flex-col items-center gap-2 pt-6 border-t border-slate-800/50">
                                    <div className="flex items-center gap-2 text-[#00e676] text-[10px] font-black uppercase tracking-widest">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)] animate-pulse"></div>
                                        Verified & Sync
                                    </div>
                                    <p className="text-slate-500 text-[9px] font-bold tracking-widest opacity-50">ID: {cabang.id_cabang}</p>
                                </div>
                            </div>

                            {/* Card Statistik Cepat */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-6 shadow-xl grid grid-cols-2 gap-4">
                                <div className="bg-[#020b17]/50 p-5 rounded-[24px] border border-slate-800/50 flex flex-col items-center text-center">
                                    <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center mb-3 border border-orange-500/20">
                                        <TrendingUp size={18} className="text-[#ee7711]" />
                                    </div>
                                    <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Revenue</p>
                                    <p className="text-white text-sm font-black tracking-tighter">{formatCurrency(cabang.pendapatan_bulan_ini)}</p>
                                </div>
                                <div className="bg-[#020b17]/50 p-5 rounded-[24px] border border-slate-800/50 flex flex-col items-center text-center">
                                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-3 border border-blue-500/20">
                                        <Star size={18} className="text-blue-400" />
                                    </div>
                                    <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest mb-1">Rating</p>
                                    <p className="text-white text-sm font-black">{cabang.rating} / 5.0</p>
                                </div>
                            </div>

                            {/* Card Kontak */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-xl">
                                <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
                                    <div className="w-1 h-4 bg-[#ee7711] rounded-full"></div> Detail Informasi
                                </h4>
                                <div className="space-y-6">
                                    <div className="flex items-start gap-5 group">
                                        <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700 group-hover:border-blue-400/30 transition-all shrink-0">
                                            <MapPin size={18} className="text-blue-400" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-wider">Alamat Cabang</p>
                                            <p className="text-white text-xs font-bold leading-relaxed mt-1">{cabang.alamat}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-5 group">
                                        <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700 group-hover:border-[#ee7711]/30 transition-all shrink-0">
                                            <Phone size={18} className="text-[#ee7711]" />
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-wider">Telepon</p>
                                            <p className="text-white text-xs font-bold mt-1 tracking-wider">{cabang.telepon}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-5 group">
                                        <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700 group-hover:border-purple-400/30 transition-all shrink-0">
                                            <Mail size={18} className="text-purple-400" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[9px] text-slate-500 uppercase font-black tracking-wider">Email Bisnis</p>
                                            <p className="text-white text-xs font-bold mt-1 truncate">{cabang.email_cabang}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── KOLOM KANAN: OPERASIONAL & MAP ── */}
                        <div className="xl:col-span-2 space-y-8">
                            {/* Lokasi Geografis (MAP) */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-xl">
                                <h3 className="text-xs font-black text-white mb-8 flex items-center gap-3 uppercase tracking-[0.2em] italic">
                                    <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span> Lokasi Geografis
                                </h3>
                                {cabang.koordinat_gps && cabang.koordinat_gps !== "-" ? (
                                    <div className="rounded-[2.5rem] overflow-hidden border border-slate-800 shadow-2xl relative">
                                        <iframe
                                            width="100%"
                                            height="350"
                                            frameBorder="0"
                                            scrolling="no"
                                            marginHeight="0"
                                            marginWidth="0"
                                            src={`https://maps.google.com/maps?q=${cabang.koordinat_gps}&z=15&output=embed`}
                                            className="grayscale-[0.1] contrast-[1.1] opacity-90 hover:opacity-100 transition-opacity"
                                        ></iframe>
                                        <div className="absolute top-6 right-6 flex gap-2">
                                            <a
                                                href={`https://www.google.com/maps/search/?api=1&query=${cabang.koordinat_gps}`}
                                                target="_blank"
                                                className="bg-[#031225] border border-slate-700 p-3 rounded-2xl text-white hover:bg-[#ee7711] hover:border-orange-500 transition-all shadow-2xl"
                                                title="Buka di Google Maps"
                                            >
                                                <Globe size={20} />
                                            </a>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 bg-[#020b17]/20 border border-dashed border-slate-800 rounded-[2.5rem] text-center">
                                        <div className="w-16 h-16 bg-slate-800/30 rounded-2xl flex items-center justify-center mb-4">
                                            <MapPin size={32} className="text-slate-700" />
                                        </div>
                                        <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">Koordinat GPS Belum Diatur</p>
                                    </div>
                                )}
                            </div>

                            {/* Teknisi Section (REDESIGNED) */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-xl">
                                <div className="flex items-center justify-between mb-8">
                                    <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] flex items-center gap-3 italic">
                                        <span className="w-1.5 h-6 bg-[#ee7711] rounded-full"></span> Teknisi Dalam Cabang
                                    </h4>
                                    <Badge variant="primary">{teknisi.length} PERSONEL</Badge>
                                </div>

                                {teknisi.length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {teknisi.map((t) => (
                                            <div key={t.id_user} className="bg-[#020b17]/40 border border-slate-800/60 rounded-2xl p-4 hover:border-slate-700 transition-all hover:bg-[#020b17]/60 group relative">
                                                <div className="flex gap-4">
                                                    <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-slate-700/50 bg-slate-900 shadow-inner">
                                                        {t.gambar && t.gambar !== '-' ? (
                                                            <img
                                                                src={t.gambar}
                                                                alt={t.nama}
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20">
                                                                <User size={32} className="text-slate-700" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <h5 className="text-white text-sm font-bold truncate tracking-tight">
                                                                {t.nama}
                                                            </h5>
                                                        </div>
                                                        <p className="text-[10px] text-[#ee7711] font-black uppercase mt-1 line-clamp-1 italic">
                                                            {t.deskripsi || "Spesialis"}
                                                        </p>
                                                        {/*  */}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-12 bg-[#020b17]/20 border border-dashed border-slate-800 rounded-3xl text-center">
                                        <Users size={32} className="text-slate-800 mb-3" />
                                        <p className="text-slate-600 text-xs font-black uppercase tracking-widest">Belum Ada Teknisi Terdaftar</p>
                                    </div>
                                )}
                            </div>

                            {/* Inventory Section (REDESIGNED) */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-xl">
                                <div className="flex items-center justify-between mb-8 border-b border-slate-800/50 pb-6">
                                    <div className="flex gap-8">
                                        {["jasa", "produk"].map((tab) => (
                                            <button
                                                key={tab}
                                                onClick={() => setActiveTab(tab)}
                                                className={`text-xs font-black uppercase tracking-[0.2em] transition-all relative ${activeTab === tab ? "text-[#ee7711] italic" : "text-slate-600 hover:text-slate-400"}`}
                                            >
                                                {tab === "jasa" ? "Katalog Jasa" : "Katalog Produk"}
                                                {activeTab === tab && <div className="absolute -bottom-[25px] left-0 w-full h-[3px] bg-[#ee7711] rounded-full shadow-[0_0_12px_#ee7711]"></div>}
                                            </button>
                                        ))}
                                    </div>
                                    <Badge variant="primary">
                                        {activeTab === "jasa" ? jasa.length : produk.length} ITEMS
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {(activeTab === "jasa" ? jasa : produk).map((item) => (
                                        <div key={item.id_katalog_jasa || item.id_katalog_produk} className="bg-[#020b17]/40 border border-slate-800/60 rounded-2xl p-4 hover:border-slate-700 transition-all hover:bg-[#020b17]/60 group">
                                            <div className="flex gap-4">
                                                <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-slate-700/50 bg-slate-900 shadow-inner">
                                                    {item.gambar && item.gambar !== '-' ? (
                                                        <img
                                                            src={item.gambar}
                                                            alt={item.nama}
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20">
                                                            {activeTab === 'jasa' ? <Wrench size={24} className="text-slate-700" /> : <ShoppingBag size={24} className="text-slate-700" />}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h5 className="text-white text-sm font-bold truncate tracking-tight">
                                                            {item.nama}
                                                        </h5>
                                                    </div>
                                                    <p className="text-[12px] text-[#ee7711] font-black mt-1">
                                                        {formatCurrency(item.harga)}
                                                    </p>
                                                    <div className="mt-3 pt-3 border-t border-slate-800/50 flex items-center justify-between">
                                                        <p className="text-[9px] text-slate-600  font-black italic">
                                                            {activeTab === 'jasa' ? `Garansi: ${item.garansi}` : `Stok: ${item.stok} UNIT`}
                                                        </p>
                                                        {activeTab === 'produk' && item.garansi && (
                                                            <span className="text-[9px] text-blue-500 font-bold ">{item.garansi}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {((activeTab === "jasa" ? jasa.length : produk.length) === 0) && (
                                        <div className="col-span-full py-16 flex flex-col items-center justify-center bg-[#020b17]/20 border border-dashed border-slate-800 rounded-3xl text-center">
                                            {activeTab === 'jasa' ? <Wrench size={32} className="text-slate-800 mb-3" /> : <Package size={32} className="text-slate-800 mb-3" />}
                                            <p className="text-slate-600 text-xs font-black uppercase tracking-widest">Katalog {activeTab} Masih Kosong</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Transaksi Section */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-2xl overflow-hidden">
                                <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-10 flex items-center gap-3 italic">
                                    <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span> Transaksi Terkini
                                </h4>
                                <div className="overflow-x-auto -mx-2">
                                    <table className="w-full text-left border-separate border-spacing-y-4">
                                        <thead>
                                            <tr className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                <th className="px-5 pb-2">Order ID</th>
                                                <th className="px-5 pb-2">Tanggal</th>
                                                <th className="px-5 pb-2">Layanan</th>
                                                <th className="px-5 pb-2">Total Bayar</th>
                                                <th className="px-5 pb-2 text-center">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {transaksi.length > 0 ? transaksi.map((trx) => (
                                                <tr key={trx.id_transaksi} className="bg-[#020b17]/50 rounded-2xl transition-all border border-slate-800 group hover:bg-[#020b17]/80">
                                                    <td className="px-5 py-5 text-white font-bold text-xs rounded-l-2xl border-y border-l border-slate-800/50">#{trx.id_transaksi}</td>
                                                    <td className="px-5 py-5 text-slate-500 text-[10px] font-bold border-y border-slate-800/50">{trx.tanggal_order}</td>
                                                    <td className="px-5 py-5 border-y border-slate-800/50"><Badge variant="primary">{trx.tipe_antrian}</Badge></td>
                                                    <td className="px-5 py-5 text-[#ee7711] font-black text-xs border-y border-slate-800/50">{formatCurrency(trx.total_bayar)}</td>
                                                    <td className="px-5 py-5 rounded-r-2xl text-center border-y border-r border-slate-800/50">
                                                        <Badge variant={trx.status_servis === "SELESAI" ? "success" : "warning"}>{trx.status_servis}</Badge>
                                                    </td>
                                                </tr>
                                            )) : (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-12 text-slate-600 text-xs font-black uppercase tracking-widest italic opacity-50">Belum Ada Transaksi</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Review Section */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-2xl">
                                <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-10 flex items-center gap-3 italic">
                                    <span className="w-1.5 h-6 bg-[#00e676] rounded-full"></span> Suara Pelanggan
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {review.length > 0 ? (
                                        review.map((rev) => (
                                            <div key={rev.id_user} className="p-7 bg-[#020b17]/40 border border-slate-800/60 rounded-[2.5rem] shadow-sm group hover:border-slate-700 transition-all">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-sm font-black text-white border border-slate-700 shadow-inner group-hover:border-[#ee7711]/30 transition-all">
                                                            {rev.nama.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="text-white text-xs font-bold  tracking-tight">{rev.nama}</p>
                                                            <p className="text-slate-500 text-[9px] font-bold mt-1 ">{rev.created_at}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 bg-orange-500/10 px-3 py-1.5 rounded-xl border border-orange-500/20">
                                                        <Star size={12} fill="#ee7711" className="text-[#ee7711]" />
                                                        <span className="text-[#ee7711] text-[11px] font-black">{rev.skor_review}.0</span>
                                                    </div>
                                                </div>
                                                <p className="text-slate-400 text-xs italic leading-relaxed border-l-2 border-[#ee7711]/30 pl-5 py-1">
                                                    "{rev.komentar_review}"
                                                </p>
                                                {rev.gambar_review && (
                                                    <div className="mt-5 w-24 h-24 rounded-2xl overflow-hidden border border-slate-800/80 shadow-md group-hover:border-slate-700 transition-all">
                                                        <img src={rev.gambar_review} alt="Review" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="col-span-full py-16 flex flex-col items-center justify-center bg-[#020b17]/20 border border-dashed border-slate-800 rounded-[2.5rem]">
                                            <div className="w-16 h-16 bg-slate-800/30 rounded-2xl flex items-center justify-center mb-4">
                                                <MessageSquare size={32} className="text-slate-700" />
                                            </div>
                                            <p className="text-slate-600 text-xs font-black uppercase tracking-widest">Belum Ada Review Masuk</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>
        </div>
    );
}
