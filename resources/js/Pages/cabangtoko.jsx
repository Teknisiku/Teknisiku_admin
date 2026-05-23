import React, { useState, useEffect } from 'react';
import { Head, usePage, router } from '@inertiajs/react';

import Sidebar from '@/Components/Sidebar';
import SearchBar from '@/Components/SearchBar';
import Badge from '@/Components/Badge';

export default function CabangToko() {

    // Props dari Laravel/Inertia
    const {
        daftarCabang = [],
        id_toko = '',
        error = null
    } = usePage().props;

    // State search
    const [search, setSearch] = useState('');

    // Debug sementara
    useEffect(() => {

        console.log('Data Cabang:', daftarCabang);
        console.log('Jumlah Cabang:', daftarCabang.length);
        console.log('Filter id_toko:', id_toko);

    }, [daftarCabang, id_toko]);

    // Filter pencarian frontend
    const filteredCabang = daftarCabang.filter((cabang) => {

        return (

            (cabang.nama_cabang || '')
                .toLowerCase()
                .includes(search.toLowerCase())

            ||

            (cabang.alamat_lengkap || '')
                .toLowerCase()
                .includes(search.toLowerCase())
        );
    });

    // Detail cabang
    const handleDetail = (idCabang) => {

        // Bisa diarahkan ke halaman detail nanti
        // Contoh:
        // router.visit(`/admin/detail-cabang/${idCabang}`);

        alert(`Detail cabang ID: ${idCabang}`);
    };

    return (

        <div className="flex min-h-screen bg-[#020b17]">

            <Head title="Manajemen Cabang Toko" />

            <Sidebar />

            <main className="flex-1">

                <div className="p-8">

                    {/* Error */}
                    {error && (

                        <div className="mb-4 p-4 bg-red-900/30 border border-red-700 rounded-xl text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Header */}
                    <div className="mb-8 flex justify-between items-center">

                        <div>

                            <h1 className="text-2xl font-bold text-white mb-2">
                                Daftar Cabang Toko
                            </h1>

                            <p className="text-slate-400 text-sm">

                                {id_toko
                                    ? 'Menampilkan daftar cabang berdasarkan toko induk terpilih.'
                                    : 'Manajemen seluruh cabang toko mitra yang terdaftar.'
                                }

                            </p>

                        </div>

                        {/* Tombol reset filter */}
                        {id_toko && (

                            <button
                                onClick={() => router.visit('/admin/cabangtoko')}
                                className="bg-[#ee7711] hover:bg-[#ff8822] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-lg"
                            >
                                Lihat Semua Cabang
                            </button>
                        )}

                    </div>

                    {/* Container Table */}
                    <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">

                        {/* Search */}
                        <div className="p-6 border-b border-slate-800">

                            <SearchBar
                                value={search}
                                onChange={setSearch}
                                placeholder="Cari cabang atau alamat..."
                            />

                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">

                            <table className="w-full text-left border-collapse">

                                <thead>

                                    <tr className="bg-slate-800/30">

                                        <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                            Nama Cabang
                                        </th>

                                        <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                            Alamat
                                        </th>

                                        <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-center">
                                            Total Teknisi
                                        </th>

                                        <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">
                                            Status
                                        </th>

                                        <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-center">
                                            Aksi
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {filteredCabang.length > 0 ? (

                                        filteredCabang.map((cabang, indeks) => (

                                            <tr
                                                key={cabang.id_cabang || indeks}
                                                className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                            >

                                                {/* Nama Cabang */}
                                                <td className="p-4">

                                                    <p className="text-white font-bold text-sm">
                                                        {cabang.nama_cabang || '-'}
                                                    </p>

                                                    {cabang.id_toko && (

                                                        <p className="text-slate-500 text-[10px] truncate max-w-[200px]">
                                                            ID Toko: {cabang.id_toko}
                                                        </p>
                                                    )}

                                                </td>

                                                {/* Alamat */}
                                                <td className="p-4 text-slate-300 text-sm max-w-[350px]">
                                                    {cabang.alamat_lengkap || '-'}
                                                </td>

                                                {/* Teknisi */}
                                                <td className="p-4 text-center">

                                                    <Badge variant="primary">
                                                        {cabang.total_teknisi || 0} Orang
                                                    </Badge>

                                                </td>

                                                {/* Status */}
                                                <td className="p-4">

                                                    {String(cabang.status_approval || '')
                                                        .toLowerCase() === 'banned' ? (

                                                        <Badge variant="danger">
                                                            Banned
                                                        </Badge>

                                                    ) : String(cabang.status_approval || '')
                                                        .toLowerCase() === 'pending' ? (

                                                        <Badge variant="warning">
                                                            Pending
                                                        </Badge>

                                                    ) : (

                                                        <Badge variant="success">
                                                            Aktif
                                                        </Badge>
                                                    )}

                                                </td>

                                                {/* Aksi */}
                                                <td className="p-4 text-center">

                                                    <button
                                                        onClick={() => handleDetail(cabang.id_cabang)}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                                                    >
                                                        Detail
                                                    </button>

                                                </td>

                                            </tr>
                                        ))

                                    ) : (

                                        <tr>

                                            <td
                                                colSpan="5"
                                                className="p-10 text-center text-slate-500 italic"
                                            >

                                                {daftarCabang.length === 0
                                                    ? 'Tidak ada data cabang dari server.'
                                                    : 'Tidak ada cabang yang sesuai pencarian.'
                                                }

                                            </td>

                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </div>

            </main>

        </div>
    );
}
