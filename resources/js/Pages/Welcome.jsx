import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    Zap,
    ShieldCheck,
    Cpu,
    Clock,
    ChevronRight,
    ArrowUpRight,
    Activity
} from 'lucide-react';

export default function Welcome() {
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
                        <button className="px-6 py-2.5 bg-white/5 text-white font-bold rounded-xl border border-white/10 hover:bg-white/10 transition-all backdrop-blur-md text-sm">
                            Layanan
                        </button>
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
                    <StatItem value="1.5k+" label="REPAIRED" />
                    <StatItem value="99%" label="SUCCESS RATE" />
                    <StatItem value="24h" label="SUPPORT READY" />
                    <StatItem value="100%" label="GUARANTEED" />
                </div>
            </section>

            {/* --- LOGIN SECTION (Sleek & Clean) --- */}
            <section className="max-w-4xl mx-auto px-6 py-20">
                <div className="bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-[2.5rem] p-12 text-center relative overflow-hidden shadow-2xl">
                    <div className="relative z-10">
                        <h2 className="text-3xl font-black text-white mb-4 uppercase italic leading-tight">
                            Siap Untuk Performa <br /> <span className="text-[#ee7711]">Yang Lebih Baik?</span>
                        </h2>
                        <p className="text-slate-400 text-sm mb-10 max-w-md mx-auto font-medium">
                            Jangan biarkan hardware bermasalah menghambat produktivitas Anda. TeknisiKu siap memberikan solusi instan.
                        </p>

                        <Link href="/login" className="inline-flex items-center gap-2 bg-white text-[#020b17] px-8 py-3 rounded-xl font-black hover:bg-[#ee7711] hover:text-white transition-all text-sm group">
                            LOGIN SEKARANG <ArrowUpRight size={18} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                    </div>
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#ee7711]/10 blur-[60px] rounded-full" />
                </div>
            </section>

            {/* --- FOOTER --- */}
            <footer className="py-12 border-t border-white/5 text-center bg-[#01060e]/50 backdrop-blur-sm">
                <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#ee7711] rounded-lg flex items-center justify-center font-black text-[#020b17]">T</div>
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
