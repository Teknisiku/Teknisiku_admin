import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';

export default function Pengaturan() {
    const { props } = usePage();
    const user = props.user; // Mengambil data user (RikoGembel) untuk Sidebar

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Pengaturan Sistem" />

            {/* Sidebar tetap muncul di kiri */}
            <Sidebar />

            {/* Konten Utama di Kanan */}
            <main className="flex-1">
                <div className="p-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-white mb-2">
                            Pengaturan Sistem
                        </h1>
                        <p className="text-slate-400 text-sm">
                            Kelola konfigurasi platform, akun administrator, dan parameter aplikasi TeknisiKu.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Card Profil Admin */}
                        <div className="bg-[#031225] border border-slate-800 rounded-2xl p-6 shadow-xl">
                            <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                                <span className="w-1 h-4 bg-[#ee7711] rounded-full"></span>
                                Profil Administrator
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Nama Lengkap</label>
                                    <input
                                        type="text"
                                        defaultValue={user?.nama || 'RikoGembel'}
                                        className="w-full bg-[#020b17] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ee7711] transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Alamat Email</label>
                                    <input
                                        type="email"
                                        defaultValue={user?.email || 'admin@teknisiku.id'}
                                        className="w-full bg-[#020b17] border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#ee7711] transition-colors"
                                    />
                                </div>
                                <button className="bg-[#ee7711] text-white px-6 py-3 rounded-xl text-sm font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-600 transition-all mt-2">
                                    Simpan Perubahan
                                </button>
                            </div>
                        </div>

                        {/* Card Keamanan & Sistem */}
                        <div className="bg-[#031225] border border-slate-800 rounded-2xl p-6 shadow-xl">
                            <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                                <span className="w-1 h-4 bg-[#ee7711] rounded-full"></span>
                                Keamanan & Sistem
                            </h3>

                            <div className="space-y-6">
                                <div className="flex items-center justify-between p-4 bg-[#020b17] border border-slate-800 rounded-xl">
                                    <div>
                                        <p className="text-sm font-bold text-white">Mode Pemeliharaan</p>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Maintenance Mode</p>
                                    </div>
                                    <div className="w-12 h-6 bg-slate-800 rounded-full relative p-1 cursor-pointer">
                                        <div className="w-4 h-4 bg-slate-600 rounded-full"></div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-[#020b17] border border-slate-800 rounded-xl">
                                    <div>
                                        <p className="text-sm font-bold text-white">Log Aktivitas</p>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">System Audit Logs</p>
                                    </div>
                                    <button className="text-[#ee7711] text-[10px] font-black uppercase hover:underline">
                                        Lihat Log
                                    </button>
                                </div>

                                <div className="pt-4 border-t border-slate-800">
                                    <p className="text-[10px] text-slate-500 font-bold uppercase mb-2">Versi Aplikasi</p>
                                    <p className="text-white font-mono text-xs">TeknisiKu v1.0.4-build.2026</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
