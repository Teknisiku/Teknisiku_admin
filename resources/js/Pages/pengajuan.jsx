import React from "react";
import { Head } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";

import PengajuanTabsAjuan from "./pengajuanTabsAjuan";
import PengajuanTabsDisetujui from "./pengajuanTabsDisetujui";
import PengajuanTabsDitolak from "./pengajuanTabsDitolak";

export default function Pengajuan({
    cabangFromBackend,
    activeTab,
}) {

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

                    {
                        activeTab === "ajuan" && (
                            <PengajuanTabsAjuan
                                cabangFromBackend={cabangFromBackend}
                            />
                        )
                    }

                    {
                        activeTab === "disetujui" && (
                            <PengajuanTabsDisetujui
                                cabangFromBackend={cabangFromBackend}
                            />
                        )
                    }

                    {
                        activeTab === "ditolak" && (
                            <PengajuanTabsDitolak
                                cabangFromBackend={cabangFromBackend}
                            />
                        )
                    }

                </div>

            </main>

        </div>
    );
}