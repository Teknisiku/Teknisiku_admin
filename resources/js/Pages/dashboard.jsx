import React from 'react';
import { Head } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar'; // Import si sidebar tadi

export default function Dashboard() {
    return (
        <div className="flex min-h-screen bg-[#020b17] text-white">
            <Head title="Dashboard" />

            {/* Panggil Disini */}
            <Sidebar />

            {/* Konten Utama */}
            <main className="flex-1 p-10">
                <h1 className="text-2xl font-bold mb-6">Ringkasan Platform</h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Card-card kamu disini */}
                </div>
            </main>
        </div>
    );
}
