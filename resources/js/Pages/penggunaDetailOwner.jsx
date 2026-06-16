import React from "react";
import Sidebar from "@/Components/Sidebar";
import Header from "@/Components/Header";
import Badge from "@/Components/Badge";
import Copyright from "@/Components/Copyright";
import { 
    Mail, 
    Phone, 
    Store, 
    MapPin, 
    Info, 
    AlertTriangle 
} from "lucide-react";

export default function PenggunaDetailOwner({ owner, error }) {
    const nama = owner?.nama ?? "-";
    const email = owner?.email ?? "-";
    const no_telp = owner?.no_telp ?? "-";
    const is_verified = owner?.is_verified ?? false;
    const gambar_profile = owner?.gambar_profile ?? null;
    const role = owner?.role ?? "owner";

    const cabangList = owner?.cabang_list ?? [];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Detail Owner"
                        subtitle="Informasi lengkap dan daftar cabang yang dikelola oleh mitra."
                        backRoute="/admin/pengguna/owner"
                    />

                    {/* ERROR STATE */}
                    {error && (
                        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl px-5 py-4">
                            <AlertTriangle size={20} className="text-red-400 shrink-0" />
                            <p className="text-red-400 text-sm font-bold">
                                {error}
                            </p>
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

                                    <h2 className="text-white font-black text-xl tracking-tight">
                                        {nama}
                                    </h2>
                                    <p className="text-slate-500 text-xs mt-1 font-bold">
                                        {email}
                                    </p>

                                    <div className="mt-4 flex flex-col items-center gap-2">
                                        <Badge variant="primary">{role.toUpperCase()}</Badge>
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
                                {/* Card Daftar Cabang */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] p-6 shadow-xl">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic">
                                            <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                                            Cabang yang Dikelola
                                        </h3>
                                        <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-slate-800/50 text-slate-400 border border-slate-700">
                                            {cabangList.length} CABANG
                                        </span>
                                    </div>

                                    {cabangList.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {cabangList.map((cabang, index) => (
                                                <div
                                                    key={cabang.id ?? index}
                                                    className="bg-[#041833]/30 border border-slate-800/50 rounded-2xl p-4 hover:border-slate-700 transition-all hover:bg-[#041833]/50 group"
                                                >
                                                    <div className="flex gap-4">
                                                        <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-slate-700/50 bg-slate-900 shadow-inner">
                                                            {cabang.gambar ? (
                                                                <img
                                                                    src={cabang.gambar}
                                                                    alt={cabang.nama_cabang}
                                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20">
                                                                    <Store size={24} className="text-slate-700" />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="text-white text-sm font-bold truncate tracking-tight">
                                                                {cabang.nama_cabang ?? cabang.nama ?? "—"}
                                                            </h4>
                                                            <div className="mt-2 space-y-1">
                                                                <div className="flex items-center gap-1.5 text-slate-500">
                                                                    <Phone size={10} className="text-[#ee7711]" />
                                                                    <p className="text-[10px] font-bold">{cabang.no_telp_cabang ?? "—"}</p>
                                                                </div>
                                                                <div className="flex items-start gap-1.5 text-slate-500">
                                                                    <MapPin size={10} className="text-[#ee7711] mt-0.5 shrink-0" />
                                                                    <p className="text-[9px] leading-relaxed line-clamp-2">{cabang.alamat_lengkap ?? "Alamat belum diatur"}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 rounded-2xl border border-dashed border-slate-800">
                                            <div className="w-16 h-16 bg-slate-800/30 rounded-2xl flex items-center justify-center mb-4 text-slate-700">
                                                <Store size={32} />
                                            </div>
                                            <h4 className="text-white font-black text-sm uppercase tracking-wider">
                                                Belum Ada Cabang
                                            </h4>
                                            <p className="text-slate-600 text-xs mt-2 max-w-[200px] leading-relaxed">
                                                Mitra ini belum mendaftarkan cabang toko apapun.
                                            </p>
                                        </div>
                                    )}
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
