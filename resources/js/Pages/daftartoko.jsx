import React, { useEffect, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import SearchBar from '@/Components/SearchBar';

export default function Cabang() {
    const { props } = usePage();
    const user = props.user; // Mengambil data user (RikoGembel) agar Sidebar tidak error
    const [search, setSearch] = useState('');
    const [tokos, setTokos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/toko')
            .then((res) => res.json())
            .then((data) => {
                console.log('DATA API:', data);
    
                setTokos(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error('FETCH ERROR:', err);
                setLoading(false);
            });
    }, []);

    const filteredToko = tokos.filter((toko) =>
        (toko.nama_toko || '')
            .toLowerCase()
            .includes(search.toLowerCase()) ||
    
        (toko.deskripsi || '')
            .toLowerCase()
            .includes(search.toLowerCase())
    );


    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Daftar Toko" />

            {/* Sidebar tetap muncul di kiri */}
            <Sidebar />

            {/* Konten Utama di Kanan */}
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
                        {/* Search */}
                        <div className="p-6 border-b border-slate-800">
                            <SearchBar
                                value={search}
                                onChange={setSearch}
                                placeholder="Cari toko..."
                            />
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-800/30">
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Nama Toko</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Lokasi</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800">Status</th>
                                    <th className="p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="p-10 text-center text-slate-500"
                                        >
                                            Loading...
                                        </td>
                                    </tr>
                                ) : filteredToko.length > 0 ? (
                                    filteredToko.map((toko) => (
                                        <tr
                                            key={toko.id_toko}
                                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                                        >
                                            <td className="p-4">
                                                <p className="text-white font-bold text-sm">
                                                    {toko.nama_toko}
                                                </p>

                                                <p className="text-slate-500 text-[10px] truncate max-w-[250px]">
                                                    ID: {toko.id_toko}
                                                </p>
                                            </td>

                                            <td className="p-4 text-slate-400 text-sm">
                                                {toko.deskripsi}
                                            </td>

                                            <td className="p-4">
                                                <span className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-[10px] font-black uppercase border border-green-500/20">
                                                    Aktif
                                                </span>
                                            </td>

                                            <td className="p-4 text-center">
                                                <button className="text-[#ee7711] hover:text-white text-xs font-bold transition-colors">
                                                    Detail
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="p-10 text-center text-slate-500 italic"
                                        >
                                            Data toko tidak ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {/* Empty State Fallback (Jika data kosong) */}
                        <div className="p-12 text-center hidden">
                            <p className="text-slate-500 text-sm italic">Belum ada toko yang terdaftar.</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
