import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import PengajuanTabsAjuan from "./pengajuanTabsAjuan";

export default function Pengajuan({
    cabangFromBackend
}) {

    const { props } = usePage();
    const user = props.user;

    return (
        <div className="flex min-h-screen bg-[#020b17]">

            <Head title="Pengajuan Toko" />

            <Sidebar />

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

                    <PengajuanTabsAjuan
                        cabangFromBackend={cabangFromBackend}
                    />

                </div>

            </main>

        </div>
    );
}