import React from "react";
import Sidebar from "@/Components/Sidebar";
import Header from "@/Components/Header";
import Badge from "@/Components/Badge";
import Copyright from "@/Components/Copyright";
import { User, Phone, Monitor, Info, AlertTriangle } from "lucide-react";

export default function PenggunaPerangkat({
    devices,
    userId,
    targetUser,
    error,
}) {
    const displayDevices = devices ?? [];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Detail Perangkat"
                        subtitle="Informasi lengkap dan daftar perangkat yang dimiliki oleh pengguna."
                        backRoute="/admin/pengguna/user"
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
                            {/* ── KOLOM KIRI (PROFIL & KONTAK) ── */}
                            <div className="lg:col-span-1 space-y-6">
                                {/* Card Profil Utama */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[24px] p-6 flex flex-col items-center text-center shadow-lg">
                                    {targetUser?.gambar_profile ? (
                                        <img
                                            src={targetUser.gambar_profile}
                                            alt={targetUser?.nama}
                                            className="w-24 h-24 rounded-2xl object-cover border-2 border-[#ee7711]/30 mb-4 shadow-2xl"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-3xl text-white font-black mb-4 border border-slate-600 shadow-2xl">
                                            {targetUser?.nama
                                                ?.charAt(0)
                                                .toUpperCase() || "U"}
                                        </div>
                                    )}

                                    <h2 className="text-white font-black text-xl tracking-tight">
                                        {targetUser?.nama || "Nama Pengguna"}
                                    </h2>
                                    <p className="text-slate-500 text-xs mt-1 font-bold">
                                        ID: {userId || "-"}
                                    </p>

                                    <div className="mt-4 flex flex-col items-center gap-2">
                                        <Badge variant="primary">PENGGUNA</Badge>
                                        <div className="flex items-center gap-2 text-[#00e676]">
                                            <div className="w-1.5 h-1.5 rounded-full bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"></div>
                                            <span className="text-[10px] font-black uppercase tracking-widest">
                                                VERIFIED
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Informasi Kontak */}
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[24px] p-6 shadow-lg">
                                    <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <Info size={14} className="text-[#ee7711]" />
                                        Informasi Akun
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4 group">
                                            <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center shrink-0 border border-slate-700 group-hover:border-[#ee7711]/50 transition-colors">
                                                <User size={18} className="text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">
                                                    User ID
                                                </p>
                                                <p className="text-white text-xs font-bold mt-0.5 break-all">
                                                    {userId || "-"}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 group">
                                            <div className="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center shrink-0 border border-slate-700 group-hover:border-[#ee7711]/50 transition-colors">
                                                <Phone size={18} className="text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">
                                                    No. Telepon
                                                </p>
                                                <p className="text-white text-xs font-bold mt-0.5">
                                                    {targetUser?.no_telepon || "-"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── KOLOM KANAN (DAFTAR PERANGKAT) ── */}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] p-6 shadow-xl">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-xs font-black text-white flex items-center gap-2 uppercase tracking-widest italic">
                                            <span className="w-1 h-4 bg-[#ee7711] rounded-full" />{" "}
                                            Perangkat Terdaftar
                                        </h3>
                                        <span className="text-[10px] font-black px-3 py-1 rounded-lg bg-slate-800/50 text-slate-400 border border-slate-700">
                                            {displayDevices.length} UNIT
                                        </span>
                                    </div>

                                    {displayDevices.length > 0 ? (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {displayDevices.map((device, index) => (
                                                <div
                                                    key={device.id ?? index}
                                                    className="bg-[#041833]/30 border border-slate-800/50 rounded-2xl p-4 hover:border-slate-700 transition-all hover:bg-[#041833]/50 group"
                                                >
                                                    <div className="flex gap-4">
                                                        <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-slate-700/50 bg-slate-900 shadow-inner">
                                                            {device.foto_perangkat ? (
                                                                <img
                                                                    src={device.foto_perangkat}
                                                                    alt={device.nama}
                                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-800/20">
                                                                    <Monitor size={24} className="text-slate-700" />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <h4 className="text-white text-sm font-bold truncate tracking-tight">
                                                                    {device.nama ?? device.nama_perangkat ?? "—"}
                                                                </h4>
                                                                <Badge variant="primary">{device.status ?? "AKTIF"}</Badge>
                                                            </div>
                                                            <p className="text-[10px] text-[#ee7711] font-black uppercase mt-1">
                                                                {device.merk ?? "Generic"}
                                                            </p>
                                                            <div className="mt-2 pt-2 border-t border-slate-800/50">
                                                                <p className="text-[9px] text-slate-600 uppercase font-black">SN: {device.serial_number ?? device.sn ?? "—"}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 rounded-2xl border border-dashed border-slate-800">
                                            <div className="w-16 h-16 bg-slate-800/30 rounded-2xl flex items-center justify-center mb-4 text-slate-700">
                                                <Monitor size={32} />
                                            </div>
                                            <h4 className="text-white font-black text-sm uppercase tracking-wider">
                                                Belum Ada Perangkat
                                            </h4>
                                            <p className="text-slate-600 text-xs mt-2 max-w-[200px] leading-relaxed">
                                                Pengguna ini belum mendaftarkan perangkat apapun.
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
