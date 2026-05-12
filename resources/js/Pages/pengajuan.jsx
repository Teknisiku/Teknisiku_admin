import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar'; // Pastikan path Sidebar sudah benar

export default function Pengajuan() {
    // Mengambil data user dari props (dikirim dari route atau middleware)
    const { props } = usePage();
    const user = props.user;

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Pengajuan Toko" />

            {/* Sidebar tetap muncul di kiri */}
            <Sidebar />

            {/* Konten Utama di Kanan */}
            <main className="flex-1">
                <div className="p-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-white mb-2">
                            Pengajuan Toko Baru
                        </h1>
                        <p className="text-slate-400 text-sm">
                            Kelola dan verifikasi pendaftaran mitra teknisi baru di platform TeknisiKu.
                        </p>
                    </div>

                    {/* Card Konten (Sama gaya dengan Dashboard) */}
                    <div className="bg-[#031225] border border-slate-800 rounded-2xl p-12 text-center shadow-xl">
                        <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
                            <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <h2 className="text-white font-bold mb-2">Tidak ada pengajuan</h2>
                        <p className="text-slate-500 text-sm max-w-xs mx-auto">
                            Belum ada dokumen atau data pengajuan toko yang perlu ditinjau saat ini.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
