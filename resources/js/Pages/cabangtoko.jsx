import React, { useEffect, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';

import Sidebar from '@/Components/Sidebar';
import SearchBar from '@/Components/SearchBar';
import Badge from '@/Components/Badge';

export default function cabangtoko() {

    const { props } = usePage();

    console.log(props);

    const brandIdDariQuery = props.brand_id || '';

    // Data dari controller Laravel
    const cabangList = props.daftarCabang || [];

    const [search, setSearch] = useState('');
    const [selectedBrandId, setSelectedBrandId] = useState(brandIdDariQuery);

    useEffect(() => {
        setSelectedBrandId(brandIdDariQuery);
    }, [brandIdDariQuery]);

    // Filter data
    const filteredCabang = cabangList.filter((cabang) => {

        const cocokPencarian =
            (cabang.nama_cabang || '')
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            (cabang.alamat_lengkap || '')
                .toLowerCase()
                .includes(search.toLowerCase());

        // Filter berdasarkan toko induk
        if (selectedBrandId) {

            return (
                String(cabang.id_toko || '')
                    .trim()
                    .toLowerCase() ===
                String(selectedBrandId)
                    .trim()
                    .toLowerCase()
                &&
                cocokPencarian
            );
        }

        return cocokPencarian;
    });

    return (
        <div className="flex min-h-screen bg-[#020b17]">

            <Head title="Manajemen Cabang Toko" />

            <Sidebar />

            <main className="flex-1">

                <div className="p-8">

                    {/* Header */}
                    <div className="mb-8 flex justify-between items-center">

                        <div>
                            <h1 className="text-2xl font-bold text-white mb-2">
                                Daftar Cabang Toko
                            </h1>

                            <p className="text-slate-400 text-sm">
                                {selectedBrandId
                                    ? 'Menampilkan daftar cabang khusus milik toko induk terpilih.'
                                    : 'Manajemen data seluruh cabang toko mitra yang terdaftar pada platform.'
                                }
                            </p>
                        </div>

                        {selectedBrandId && (
                            <button
                                onClick={() => setSelectedBrandId('')}
                                className="bg-[#ee7711] hover:bg-[#ff8822] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-lg"
                            >
                                Lihat Semua Cabang
                            </button>
                        )}

                    </div>

                    {/* Table Container */}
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
                                                    {cabang.nama_cabang}
                                                </p>

                                                {cabang.id_toko && (
                                                    <p className="text-slate-500 text-[10px] truncate max-w-[200px]">
                                                        Induk ID: {cabang.id_toko}
                                                    </p>
                                                )}

                                            </td>

                                            {/* Alamat */}
                                            <td className="p-4 text-slate-300 text-sm max-w-[350px]">
                                                {cabang.alamat_lengkap || '-'}
                                            </td>

                                            {/* Total Teknisi */}
                                            <td className="p-4 text-center">

                                                <Badge variant="primary">
                                                    {cabang.total_teknisi} Orang
                                                </Badge>

                                            </td>

                                            {/* Status */}
                                            <td className="p-4">

                                                {String(
                                                    cabang.status_approval ||
                                                    cabang.status ||
                                                    ''
                                                ).toLowerCase() === 'banned' ? (

                                                    <Badge variant="danger">
                                                        Banned
                                                    </Badge>

                                                ) : String(
                                                    cabang.status_approval ||
                                                    cabang.status ||
                                                    ''
                                                ).toLowerCase() === 'pending' ? (

                                                    <Badge variant="warning">
                                                        Pending
                                                    </Badge>

                                                ) : (

                                                    <Badge variant="success">
                                                        Aktif
                                                    </Badge>

                                                )}

                                            </td>

                                        </tr>
                                    ))

                                ) : (

                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="p-10 text-center text-slate-500 italic"
                                        >
                                            Tidak ada data cabang ditemukan.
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