import React from "react";
import Sidebar from "@/Components/Sidebar";
import Header from "@/Components/Header";
import Badge from "@/Components/Badge";
import Copyright from "@/Components/Copyright";
import { 
    User, 
    Mail, 
    Phone, 
    MapPin, 
    Briefcase, 
    FileText, 
    Award, 
    CreditCard, 
    Info, 
    AlertTriangle,
    Eye
} from "lucide-react";

// ── Helper Kartu Dokumen ──────────────────────────────────────────────────────
function DocCard({ label, url, icon: Icon, colorClass, borderClass, bgClass }) {
    return (
        <div className={`rounded-2xl border p-5 flex flex-col items-center gap-4 transition-all hover:shadow-lg ${
            url ? `${borderClass} ${bgClass}` : "border-slate-800/50 bg-slate-800/10"
        }`}>
            {/* Icon */}
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                url ? bgClass : "bg-slate-800/50"
            }`}>
                <Icon size={24} className={url ? colorClass : "text-slate-700"} />
            </div>

            {/* Label & Status */}
            <div className="text-center">
                <p className={`text-[11px] font-black uppercase tracking-widest ${
                    url ? colorClass : "text-slate-700"
                }`}>
                    {label}
                </p>
                <p className={`text-[10px] mt-1 font-bold ${url ? "text-slate-500" : "text-slate-800"}`}>
                    {url ? "DOKUMEN TERSEDIA" : "BELUM DIUPLOAD"}
                </p>
            </div>

            {/* Tombol */}
            {url ? (
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${colorClass} border ${borderClass} px-4 py-2 rounded-xl transition-all hover:bg-white/5`}
                >
                    <Eye size={12} />
                    Lihat File
                </a>
            ) : (
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-800 border border-slate-800/50 px-4 py-2 rounded-xl bg-transparent">
                    Tidak Ada
                </span>
            )}
        </div>
    );
}

// ── Halaman Utama ─────────────────────────────────────────────────────────────
export default function PenggunaDetailTeknisi({ teknisi, error }) {
    const nama           = teknisi?.nama           ?? "-";
    const email          = teknisi?.email          ?? "-";
    const no_telp        = teknisi?.no_telp        ?? "-";
    const is_verified    = teknisi?.is_verified    ?? false;
    const gambar_profile = teknisi?.gambar_profile ?? null;
    const role           = teknisi?.role           ?? "teknisi";
    const deskripsi      = teknisi?.deskripsi      ?? "-";

    const ijazah     = teknisi?.ijazah     ?? null;
    const ktp        = teknisi?.ktp        ?? null;
    const sertifikat = teknisi?.sertifikat ?? null;

    const cabang        = teknisi?.cabang        ?? null;
    const nama_cabang   = cabang?.nama_cabang    ?? teknisi?.nama_cabang    ?? null;
    const alamat_cabang = cabang?.alamat_lengkap ?? teknisi?.alamat_lengkap ?? null;
    const telp_cabang   = cabang?.no_telp_cabang ?? teknisi?.no_telp_cabang ?? null;
    const owner_nama    = cabang?.owner?.nama    ?? teknisi?.owner_nama     ?? null;

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Detail Teknisi"
                        subtitle="Informasi lengkap dan dokumen profesional teknisi."
                        backRoute="/admin/pengguna/teknisi"
                    />

                    {/* ERROR STATE */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4">
                            <AlertTriangle size={20} className="text-red-400 shrink-0" />
                            <p className="text-red-400 text-sm font-bold">{error}</p>
                        </div>
                    )}

                    {!error && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                            {/* ── KOLOM KIRI ── */}
                            <div className="lg:col-span-1 space-y-6">

                                {/* Card Profil */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[24px] p-6 flex flex-col items-center text-center shadow-lg">
                                    {gambar_profile ? (
                                        <img
                                            src={gambar_profile}
                                            alt={nama}
                                            className="w-24 h-24 rounded-2xl object-cover border-2 border-[#ee7711]/30 mb-4 shadow-2xl"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-3xl text-white font-black mb-4 border border-slate-600 shadow-2xl">
                                            {nama.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <h2 className="text-white font-black text-xl tracking-tight">{nama}</h2>
                                    <p className="text-slate-500 text-xs mt-1 font-bold">{email}</p>
                                    
                                    <div className="mt-4 flex flex-col items-center gap-2">
                                        <Badge variant="warning">{role.toUpperCase()}</Badge>
                                        <div className={`flex items-center gap-2 ${is_verified ? "text-[#00e676]" : "text-yellow-400"}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${
                                                is_verified
                                                    ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                    : "bg-yellow-400"
                                            }`}></div>
                                            <span className="text-[10px] font-black uppercase tracking-widest">
                                                {is_verified ? "VERIFIED" : "PENDING"}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Kontak */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[24px] p-6 shadow-lg">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <Info size={14} className="text-[#ee7711]" />
                                        Informasi Kontak
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 group">
                                            <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center shrink-0 border border-slate-700 group-hover:border-[#ee7711]/50 transition-colors">
                                                <Mail size={18} className="text-slate-400" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Email</p>
                                                <p className="text-white text-xs font-bold mt-0.5 truncate">{email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 group">
                                            <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center shrink-0 border border-slate-700 group-hover:border-[#ee7711]/50 transition-colors">
                                                <Phone size={18} className="text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">No. Telepon</p>
                                                <p className="text-white text-xs font-bold mt-0.5">{no_telp}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── KOLOM KANAN ── */}
                            <div className="lg:col-span-2 space-y-6">

                                {/* Card Deskripsi */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] p-6 shadow-xl">
                                    <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic mb-4">
                                        <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                                        Deskripsi Profesional
                                    </h3>
                                    <div className="bg-slate-900/20 rounded-2xl p-4 border border-slate-800/50">
                                        <p className="text-slate-300 text-sm leading-relaxed italic">"{deskripsi}"</p>
                                    </div>
                                </div>

                                {/* Card Cabang & Owner */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] p-6 shadow-xl">
                                    <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic mb-6">
                                        <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                                        Tempat Bekerja (Cabang)
                                    </h3>
                                    
                                    {nama_cabang ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-900/30 border border-slate-800/50 group">
                                                <div className="w-12 h-12 rounded-xl bg-[#ee7711]/10 flex items-center justify-center border border-[#ee7711]/20 shrink-0">
                                                    <Briefcase size={24} className="text-[#ee7711]" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Nama Cabang</p>
                                                    <p className="text-white text-sm font-bold mt-1 tracking-tight">{nama_cabang}</p>
                                                </div>
                                            </div>
                                            
                                            {owner_nama && (
                                                <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-900/30 border border-slate-800/50">
                                                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shrink-0">
                                                        <User size={24} className="text-blue-400" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Nama Owner</p>
                                                        <p className="text-white text-sm font-bold mt-1 tracking-tight">{owner_nama}</p>
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-900/30 border border-slate-800/50 col-span-1 md:col-span-2">
                                                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0">
                                                    <MapPin size={24} className="text-emerald-400" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Alamat Lengkap</p>
                                                    <p className="text-white text-sm font-bold mt-1 leading-relaxed">{alamat_cabang || "Alamat belum diatur"}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-10 text-center bg-slate-900/20 rounded-2xl border border-dashed border-slate-800">
                                            <div className="w-16 h-16 bg-slate-800/30 rounded-2xl flex items-center justify-center mb-4 text-slate-700">
                                                <Briefcase size={32} />
                                            </div>
                                            <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Belum Terdaftar di Cabang</p>
                                        </div>
                                    )}
                                </div>

                                {/* Card Dokumen Profesional */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] p-6 shadow-xl">
                                    <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic mb-6">
                                        <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                                        Dokumen Profesional
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <DocCard
                                            label="Ijazah"
                                            url={ijazah}
                                            icon={FileText}
                                            colorClass="text-blue-400"
                                            borderClass="border-blue-500/20"
                                            bgClass="bg-blue-500/5"
                                        />
                                        <DocCard
                                            label="Sertifikat"
                                            url={sertifikat}
                                            icon={Award}
                                            colorClass="text-purple-400"
                                            borderClass="border-purple-500/20"
                                            bgClass="bg-purple-500/5"
                                        />
                                        <DocCard
                                            label="KTP"
                                            url={ktp}
                                            icon={CreditCard}
                                            colorClass="text-green-400"
                                            borderClass="border-green-500/20"
                                            bgClass="bg-green-500/5"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>
        </div>
    );
}