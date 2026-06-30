import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    Zap,
    ShieldCheck,
    Cpu,
    Clock,
    ChevronRight,
    ArrowUpRight,
    Activity,
    Store,
    MapPin,
    Star,
    Quote,
    ChevronLeft,
    Search,
    Wrench,
    CheckCircle,
    HardDrive,
    Monitor,
    ShieldAlert,
    Battery
} from 'lucide-react';

export default function Welcome() {
    const [tokos, setTokos] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
    const [stats, setStats] = useState({
        toko: 0,
        cabang: 0,
        layanan: 0,
    });

    const nextReview = () => {
        setCurrentReviewIndex((prev) => (prev + 1) % reviews.length);
    };

    const prevReview = () => {
        setCurrentReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
    };

    useEffect(() => {
        if (reviews.length <= 1) return;
        const interval = setInterval(nextReview, 5000);
        return () => clearInterval(interval);
    }, [reviews.length]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resCabang, resReview, resStats] = await Promise.all([
                    axios.get('http://localhost:3000/api/cabang/public-list').catch(() => ({ data: [] })),
                    axios.get('http://localhost:3000/api/transaksi/public-reviews').catch(() => ({ data: [] })),
                    axios.get('http://localhost:3000/api/toko/public-stats').catch(() => ({ data: { toko: 0, cabang: 0, layanan: 0 } }))
                ]);

                const data = resCabang.data || [];
                setTokos(data);
                setReviews(resReview.data || []);

                const statsData = resStats.data || { toko: 0, cabang: 0, layanan: 0 };
                setStats({
                    toko: statsData.toko || 0,
                    cabang: statsData.cabang || 0,
                    layanan: statsData.layanan || 0,
                });
            } catch (err) {
                console.error("Gagal mengambil data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    return (
        <div className="min-h-screen bg-[#020b17] text-slate-200 font-sans selection:bg-[#ee7711] selection:text-white">
            <Head title="TeknisiKu | Professional Hardware Care" />

            {/* --- BACKGROUND DECOR --- */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#ee7711]/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-600/5 blur-[120px] rounded-full" />
            </div>

            {/* --- HERO SECTION --- */}
            <header className="relative pt-24 pb-16 px-6">
                <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-[0.2em] text-[#ee7711] mb-8 uppercase backdrop-blur-md">
                        <Zap size={12} className="fill-[#ee7711]" />
                        Next-Gen Hardware Solutions
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-6 leading-[1.1]">
                        EMPOWERING <br />
                        <span className="text-[#ee7711]">HARDWARE.</span>
                    </h1>

                    <p className="text-base text-slate-400 max-w-xl mx-auto leading-relaxed mb-10 font-medium">
                        "Restoring Performance, Maximizing Potential." <br />
                        Partner teknis terpercaya untuk restorasi dan optimasi perangkat profesional Anda.
                    </p>

                    <div className="flex flex-row items-center justify-center gap-4 w-full">
                        <Link href="/login" className="px-6 py-2.5 bg-[#ee7711] text-white font-bold rounded-xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 group text-sm">
                            Mulai Konsultasi
                            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                        {/* <button className="px-6 py-2.5 bg-white/5 text-white font-bold rounded-xl border border-white/10 hover:bg-white/10 transition-all backdrop-blur-md text-sm">
                            Layanan
                        </button> */}
                    </div>
                </div>
            </header>

            {/* --- FEATURE SECTION --- */}
            <section className="relative z-10 max-w-5xl mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
                    <div className="text-center md:text-left">
                        <h2 className="text-2xl font-black text-white uppercase italic tracking-tight mb-4">
                            Mengapa TeknisiKu?
                        </h2>
                        <p className="text-slate-500 text-sm font-medium max-w-sm leading-relaxed mx-auto md:mx-0">
                            Dedikasi pada presisi dan kecepatan menjadikan kami pilihan utama bagi para profesional dan antusias teknologi.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <AdvantageCard
                            icon={<Cpu size={18} />}
                            title="Teknisi Spesialis"
                            desc="Ditangani langsung oleh ahli telekomunikasi dan elektro yang memahami setiap jalur sirkuit."
                        />
                        <AdvantageCard
                            icon={<Clock size={18} />}
                            title="Express Service"
                            desc="Diagnosis cepat dengan estimasi waktu akurat agar produktivitas Anda tak terganggu."
                        />
                    </div>
                </div>
            </section>

            {/* --- STATS (Berjejer Horizontal) --- */}
            <section className="max-w-5xl mx-auto px-6 py-8">
                <div className="flex flex-wrap justify-between gap-8 py-8 border-y border-white/5">
                    <StatItem value={stats.toko + "+"} label="MITRA TOKO" />
                    <StatItem value={stats.cabang + "+"} label="CABANG TERSEBAR" />
                    <StatItem value={stats.layanan + "+"} label="LAYANAN TERSEDIA" />
                    <StatItem value="24/7" label="SUPPORT READY" />
                </div>
            </section>

            {/* --- WORKFLOW SECTION --- */}
            <section className="max-w-5xl mx-auto px-6 py-20 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="text-center mb-16 relative z-10">
                    <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-[0.2em] text-[#ee7711] mb-4 uppercase backdrop-blur-md">
                        Proses Sistematis
                    </div>
                    <h2 className="text-3xl md:text-4xl font-black text-white uppercase italic tracking-tight mb-4">
                        Standard <span className="text-[#ee7711]">Operasional</span>
                    </h2>
                    <p className="text-slate-400 text-sm font-medium max-w-lg mx-auto">
                        Kami menerapkan alur kerja terstruktur untuk memastikan perangkat Anda ditangani dengan aman, transparan, dan presisi.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
                    {/* Line Connector for Desktop */}
                    <div className="hidden md:block absolute top-12 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent -z-10" />

                    <StepCard
                        number="01"
                        icon={<Activity size={24} />}
                        title="Konsultasi"
                        desc="Jelaskan kendala Anda. Kami beri estimasi awal."
                    />
                    <StepCard
                        number="02"
                        icon={<Search size={24} />}
                        title="Diagnosis"
                        desc="Pengecekan fisik dan software secara menyeluruh."
                    />
                    <StepCard
                        number="03"
                        icon={<Wrench size={24} />}
                        title="Reparasi"
                        desc="Eksekusi perbaikan oleh ahlinya dengan sparepart original."
                    />
                    <StepCard
                        number="04"
                        icon={<CheckCircle size={24} />}
                        title="Quality Control"
                        desc="Pengujian ketat sebelum dikembalikan beserta garansi."
                    />
                </div>
            </section>

            {/* --- SERVICES CATALOG --- */}
            <section className="bg-[#01060e] py-20 border-y border-white/5 relative z-10">
                <div className="max-w-5xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                        <div>
                            <h2 className="text-3xl md:text-4xl font-black text-white uppercase italic tracking-tight mb-4">
                                Spesialisasi <span className="text-[#ee7711]">Layanan</span>
                            </h2>
                            <p className="text-slate-400 text-sm font-medium max-w-md">
                                Mulai dari maintenance rutin hingga micro-soldering. TeknisiKu memiliki kapabilitas untuk berbagai jenis perangkat keras.
                            </p>
                        </div>
                        <Link href="/login" className="inline-flex items-center gap-2 text-[#ee7711] font-bold text-sm hover:text-white transition-colors group uppercase tracking-wide">
                            Jelajahi Katalog Layanan <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <ServiceCard
                            icon={<Cpu size={28} />}
                            title="Board & Micro-Soldering"
                            desc="Perbaikan IC, sirkuit pendek, dan penggantian komponen motherboard tingkat lanjut."
                        />
                        <ServiceCard
                            icon={<HardDrive size={28} />}
                            title="Storage & Data Recovery"
                            desc="Penyelamatan data dari drive rusak dan upgrade SSD NVMe kecepatan tinggi."
                        />
                        <ServiceCard
                            icon={<Monitor size={28} />}
                            title="Display Replacement"
                            desc="Penggantian layar laptop/smartphone dengan kalibrasi warna presisi."
                        />
                        <ServiceCard
                            icon={<Battery size={28} />}
                            title="Power Systems"
                            desc="Perbaikan masalah charging, penggantian baterai, dan manajemen daya."
                        />
                        <ServiceCard
                            icon={<ShieldAlert size={28} />}
                            title="Overhaul & Cleaning"
                            desc="Pembersihan total debu, repaste thermal compound untuk atasi overheating ekstrim."
                        />
                        <div className="bg-gradient-to-br from-[#ee7711] to-orange-600 rounded-2xl p-8 flex flex-col justify-center relative overflow-hidden group hover:shadow-[0_0_40px_rgba(238,119,17,0.3)] transition-all">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-[40px] group-hover:scale-150 transition-transform duration-700" />
                            <h3 className="text-2xl font-black text-white uppercase italic tracking-tight mb-2 relative z-10">Kendala Spesifik?</h3>
                            <p className="text-orange-100 text-sm font-medium mb-6 relative z-10">Konsultasikan keluhan hardware Anda langsung ke ahlinya.</p>
                            <Link href="/login" className="inline-flex w-max items-center gap-2 bg-white text-[#ee7711] px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-orange-50 transition-colors relative z-10">
                                Tanya Teknisi
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- MITRA TOKO SECTION --- */}
            <section className="w-full py-12">
                <div className="max-w-5xl mx-auto px-6 text-center mb-10">
                    <h2 className="text-2xl font-black text-white uppercase italic tracking-tight mb-2">
                        Cabang-Cabang <span className="text-[#ee7711]">Teratas</span>
                    </h2>
                    <p className="text-slate-400 text-sm font-medium">
                        Jaringan toko profesional yang siap memberikan solusi instan untuk perangkat Anda.
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#ee7711]"></div>
                    </div>
                ) : tokos.length > 0 ? (
                    <div className="flex overflow-x-auto gap-6 px-6 md:px-12 lg:px-[calc((100vw-1024px)/2+24px)] pb-12 pt-4 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        {tokos.map((cabang) => (
                            <div key={cabang.id_cabang} className="snap-start shrink-0 w-[300px] md:w-[360px]">
                                <CabangCard cabang={cabang} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 text-slate-500 text-sm">
                        Belum ada data cabang mitra.
                    </div>
                )}
            </section>

            {/* --- TESTIMONIAL CAROUSEL SECTION --- */}
            {reviews.length > 0 && (
                <section className="max-w-5xl mx-auto px-6 py-16">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-black text-white uppercase italic tracking-tight mb-2">
                            Apa Kata <span className="text-[#ee7711]">Mereka?</span>
                        </h2>
                        <p className="text-slate-400 text-sm font-medium">
                            Pengalaman nyata dari pelanggan yang telah menggunakan jasa mitra TeknisiKu.
                        </p>
                    </div>

                    <div className="relative max-w-3xl mx-auto">
                        <div className="overflow-hidden rounded-3xl">
                            <div
                                className="flex transition-transform duration-500 ease-in-out"
                                style={{ transform: `translateX(-${currentReviewIndex * 100}%)` }}
                            >
                                {reviews.map((rev) => (
                                    <div key={rev.id_transaksi} className="w-full shrink-0">
                                        <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 p-10 h-full relative">
                                            <Quote size={40} className="text-[#ee7711]/20 absolute top-6 right-8" />
                                            <div className="flex gap-1 mb-4">
                                                {[...Array(rev.skor_review)].map((_, i) => (
                                                    <Star key={i} size={16} className="fill-yellow-400 text-yellow-400" />
                                                ))}
                                            </div>
                                            <p className="text-slate-300 italic mb-8 relative z-10 font-medium leading-relaxed md:text-lg">
                                                "{rev.komentar_review}"
                                            </p>
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-slate-800 overflow-hidden flex items-center justify-center shrink-0 border border-white/10">
                                                    {rev.pengguna?.gambar_profile ? (
                                                        <img src={rev.pengguna.gambar_profile} alt="Profile" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-white font-bold">{rev.pengguna?.nama?.charAt(0) || 'U'}</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <h4 className="text-white font-bold text-sm">{rev.pengguna?.nama || 'Pelanggan'}</h4>
                                                    <p className="text-xs text-[#ee7711] font-medium">
                                                        Di {rev.cabang?.toko?.nama_toko || 'Mitra TeknisiKu'} ({rev.cabang?.nama_cabang || 'Cabang'})
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {reviews.length > 1 && (
                            <>
                                <button
                                    onClick={prevReview}
                                    className="absolute left-[-20px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#031225] border border-white/10 flex items-center justify-center text-white hover:bg-[#ee7711] hover:border-[#ee7711] transition-all z-10"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={nextReview}
                                    className="absolute right-[-20px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#031225] border border-white/10 flex items-center justify-center text-white hover:bg-[#ee7711] hover:border-[#ee7711] transition-all z-10"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </>
                        )}

                        {/* Indicators */}
                        {reviews.length > 1 && (
                            <div className="flex justify-center gap-2 mt-6">
                                {reviews.map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentReviewIndex(i)}
                                        className={`w-2 h-2 rounded-full transition-all ${i === currentReviewIndex ? 'bg-[#ee7711] w-6' : 'bg-white/20 hover:bg-white/40'}`}
                                        aria-label={`Go to slide ${i + 1}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* --- FINAL CTA --- */}
            <section className="max-w-4xl mx-auto px-6 py-28 text-center relative z-10">
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-[#ee7711]/20 to-blue-600/10 blur-[100px] -z-10" />
                    <h2 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tight mb-6 leading-tight">
                        Waktunya Mengembalikan <br /> Performa <span className="text-[#ee7711]">Puncak.</span>
                    </h2>
                    <p className="text-slate-400 text-base font-medium max-w-xl mx-auto mb-10">
                        Bergabunglah dengan ribuan profesional lain yang telah mempercayakan pemulihan perangkat mereka kepada jaringan teknisi handal TeknisiKu.
                    </p>
                    <Link href="/login" className="inline-flex items-center gap-3 bg-[#ee7711] text-white px-8 py-4 rounded-xl font-black text-sm uppercase tracking-wider hover:bg-orange-600 hover:scale-105 transition-all shadow-[0_0_30px_rgba(238,119,17,0.3)]">
                        MULAI KONSULTASI SEKARANG <ArrowUpRight size={20} />
                    </Link>
                </div>
            </section>

            {/* --- FOOTER --- */}
            <footer className="py-12 border-t border-white/5 text-center bg-[#01060e]/50 backdrop-blur-sm relative z-10">
                <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#ee7711] rounded-lg flex items-center justify-center overflow-hidden">
                        <img 
                            src="/vendor/scribe/images/logo2.png" 
                            alt="Logo TeknisiKu" 
                            className="w-full h-full object-contain p-1" // Tambahkan padding jika ingin logo tidak terlalu mepet ke pinggir
                        />
                    </div>
                    <span className="font-black text-white italic uppercase tracking-tighter">TeknisiKu.id</span>
                </div>
                <div className="flex justify-center gap-8 mb-6">
                    {['Instagram', 'WhatsApp', 'Github'].map((link) => (
                        <a key={link} href="#" className="text-[10px] font-bold text-slate-500 hover:text-[#ee7711] transition-colors tracking-widest uppercase">{link}</a>
                    ))}
                </div>
                <p className="text-[9px] text-slate-700 font-bold tracking-[0.3em] uppercase">
                    © 2026 TeknisiKu Ecosystem • Restoring Potential
                </p>
            </footer>
        </div>
    );
}

function AdvantageCard({ icon, title, desc }) {
    return (
        <div className="flex gap-5 p-5 rounded-2xl bg-[#031225]/40 border border-white/5 hover:border-[#ee7711]/20 transition-all group">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center text-[#ee7711] group-hover:bg-[#ee7711] group-hover:text-white transition-colors shadow-inner">
                {icon}
            </div>
            <div>
                <h3 className="text-sm font-bold text-white mb-1 uppercase italic tracking-tight">{title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">{desc}</p>
            </div>
        </div>
    );
}

function StatItem({ value, label }) {
    return (
        <div className="text-center flex-1 min-w-[120px]">
            <div className="text-3xl font-black text-white tracking-tighter mb-1">{value}</div>
            <div className="text-[9px] font-black text-[#ee7711] uppercase tracking-widest">{label}</div>
        </div>
    );
}

function CabangCard({ cabang }) {
    return (
        <div className="bg-[#031225]/60 border border-white/10 rounded-2xl overflow-hidden hover:border-[#ee7711]/50 hover:shadow-[0_0_30px_rgba(238,119,17,0.15)] hover:-translate-y-2 transition-all duration-300 group flex flex-col h-full text-left backdrop-blur-sm">
            <div className="h-44 bg-slate-800/50 relative overflow-hidden flex items-center justify-center">
                 <div className="absolute inset-0 bg-gradient-to-t from-[#031225] via-transparent to-transparent z-20 pointer-events-none opacity-90" />

                 {cabang.gambar || cabang.logo_toko ? (
                     <img src={cabang.gambar || cabang.logo_toko} alt={cabang.nama_cabang} className="w-full h-full object-cover relative z-10 group-hover:scale-110 transition-transform duration-700" />
                 ) : (
                     <Store className="text-slate-500 opacity-30 relative z-10" size={40} />
                 )}

                 {cabang.status_toko && (
                    <div className="absolute top-4 right-4 z-30">
                        <div className="flex items-center gap-2 bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 px-3 py-1.5 rounded-lg text-[10px] font-black text-emerald-400 uppercase tracking-widest shadow-lg">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
                            BUKA
                        </div>
                    </div>
                 )}
            </div>

            <div className="p-6 flex-1 flex flex-col relative z-20 -mt-8">
                <div className="text-[10px] font-black text-[#ee7711] uppercase tracking-widest mb-1.5 drop-shadow-md">
                    {cabang.nama_toko || 'Mitra TeknisiKu'}
                </div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight mb-4 group-hover:text-[#ee7711] transition-colors leading-snug line-clamp-2" title={cabang.nama_cabang}>
                    {cabang.nama_cabang}
                </h3>

                <div className="space-y-3 mb-6 flex-1">
                    <div className="flex items-start gap-3 text-sm text-slate-400 font-medium">
                        <div className="w-8 h-8 shrink-0 rounded-lg bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-[#ee7711]/10 group-hover:border-[#ee7711]/30 transition-colors">
                            <MapPin size={14} className="text-[#ee7711]" />
                        </div>
                        <span className="mt-1 leading-relaxed line-clamp-2">{cabang.alamat_lengkap || 'Alamat tidak tersedia'}</span>
                    </div>
                </div>

                <div className="mt-auto pt-5 border-t border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-3 py-1.5 rounded-lg text-sm font-black text-yellow-400">
                        <Star size={14} className="fill-yellow-400" />
                        {cabang.rating || 'Baru'}
                        {cabang.total_ulasan > 0 && (
                            <span className="text-slate-400 text-xs font-bold ml-1">({cabang.total_ulasan})</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StepCard({ number, icon, title, desc }) {
    return (
        <div className="text-center group relative">
            <div className="w-16 h-16 mx-auto bg-[#031225] border border-white/10 rounded-2xl flex items-center justify-center text-[#ee7711] mb-6 relative z-10 group-hover:-translate-y-2 group-hover:border-[#ee7711]/50 group-hover:shadow-[0_0_30px_rgba(238,119,17,0.2)] transition-all duration-300">
                {icon}
                <div className="absolute -top-3 -right-3 w-6 h-6 bg-[#ee7711] text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-[#020b17]">
                    {number}
                </div>
            </div>
            <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2 italic">{title}</h3>
            <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-[200px] mx-auto">{desc}</p>
        </div>
    );
}

function ServiceCard({ icon, title, desc }) {
    return (
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:bg-white/[0.04] hover:border-white/10 transition-colors group">
            <div className="w-12 h-12 bg-slate-800/50 rounded-xl flex items-center justify-center text-[#ee7711] mb-5 group-hover:scale-110 group-hover:bg-[#ee7711]/10 transition-all shadow-inner">
                {icon}
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">{title}</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">{desc}</p>
        </div>
    );
}
