import React, { useState } from 'react';
import { Head, usePage, Link } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import SearchBar from '@/Components/SearchBar';
import DataNotFound from '@/Components/DataNotFound';
import Badge from "@/Components/Badge";

export default function Cabang() {
    const { props } = usePage();

    // Menangkap data user untuk Sidebar dan daftarToko untuk isi tabel
    const user = props.user;
    const tokos = props.daftarToko || [];

    const [search, setSearch] = useState('');

    // Memfilter data toko berdasarkan pencarian kata kunci nama, deskripsi, atau owner
    const filteredToko = tokos.filter((toko) =>
        (toko.nama_toko || '').toLowerCase().includes(search.toLowerCase()) ||
        (toko.deskripsi || '').toLowerCase().includes(search.toLowerCase()) ||
        (toko.nama_owner_toko || '').toLowerCase().includes(search.toLowerCase()) ||
        (toko.id_owner_toko || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Daftar Toko" />

            {/* Sidebar diisi data user agar tidak error */}
            <Sidebar user={user} />

            <main className="flex-1">
                <div className="p-8">
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-white mb-2">
                            Daftar Toko & Cabang
                        </h1>
                        <p className="text-slate-400 text-sm">
                            Manajemen seluruh mitra teknisi yang telah terverifikasi di sistem TeknisiKu.
                        </p>
                    </div>

                    {/* Table Container */}
                    <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        {/* Search Bar */}
                        <div className="p-6 border-b border-slate-800">
                            <SearchBar
                                value={search}
                                onChange={setSearch}
                                placeholder="Cari toko atau owner..."
                            />
                        </div>

                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-800/30">
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Nama Toko</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Nama Owner</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Deskripsi</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-center">Jumlah Cabang</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Status</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredToko.length > 0 ? (
                                    filteredToko.map((toko) => (
                                        <tr
                                            key={toko.id_toko}
                                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                        >
                                            {/* Nama Toko & ID */}
                                            <td className="p-4">
                                                <p className="text-white font-bold text-sm">
                                                    {toko.nama_toko}
                                                </p>
                                                <p className="text-slate-500 text-[10px] truncate max-w-[250px]">
                                                    ID: {toko.id_toko}
                                                </p>
                                            </td>

                                            {/* Nama Owner */}
                                            <td className="p-4">
                                                <p className="text-slate-300 font-bold text-sm">
                                                    {toko.nama_owner_toko}
                                                </p>
                                                {toko.id_owner_toko && (
                                                    <p className="text-slate-500 text-[10px] truncate max-w-[150px]">
                                                        ID: {toko.id_owner_toko}
                                                    </p>
                                                )}
                                            </td>

                                            {/* Deskripsi */}
                                            <td className="p-4 text-slate-400 text-[11px] max-w-[180px] truncate">
                                                {toko.deskripsi}
                                            </td>

                                            {/* Jumlah Cabang */}
                                            <td className="p-4 text-center">
                                                <Badge variant="primary">
                                                    {toko.total_cabang ?? 0} Cabang
                                                </Badge>
                                            </td>

                                            {/* Status */}
                                            <td className="p-4">
                                                <Badge variant="success">
                                                    Aktif
                                                </Badge>
                                            </td>

                                            {/* Aksi Detail */}
                                            <td className="p-4 text-center">
                                                <Link
                                                    href={`/admin/cabangtoko?id_toko=${toko.id_toko}`}
                                                    className="text-[#ee7711] hover:text-white text-xs font-bold transition-colors inline-block"
                                                >
                                                    Detail
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="p-0">
                                            <DataNotFound message="Data tidak ditemukan" />
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
