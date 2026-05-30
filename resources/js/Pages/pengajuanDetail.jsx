import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar'; // Sesuaikan path dengan lokasi Sidebar Anda
import Modal from '@/Components/Modal';
import Button from '@/Components/Button';
import {
    Store, MapPin, Phone, FileText, CheckCircle,
    XCircle, Clock, ArrowLeft, ExternalLink, ShieldCheck,
    User as UserIcon, Calendar, Info
} from 'lucide-react';

const DetailPengajuan = ({ toko, cabang, owner, fromStatus, auth }) => {
    const { post, processing } = useForm();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pendingStatus, setPendingStatus] = useState(null);

    // Tentukan route kembali berdasarkan status asal
    const backRoute = fromStatus === 'approved' ? '/admin/pengajuan/disetujui' :
                      fromStatus === 'banned' ? '/admin/pengajuan/ditolak' :
                      '/admin/pengajuan';

    // Fungsi untuk membuka modal konfirmasi
    const openConfirmModal = (newStatus) => {
        setPendingStatus(newStatus);
        setIsModalOpen(true);
    };

    // Fungsi untuk mengirim perubahan status ke backend
    const handleConfirmAction = () => {
        if (!pendingStatus) return;

        // Tentukan endpoint berdasarkan status
        let endpoint = `/admin/pengajuan/${cabang.id_cabang}/pending`;
        if (pendingStatus === 'approved') endpoint = `/admin/pengajuan/${cabang.id_cabang}/approve`;
        if (pendingStatus === 'banned') endpoint = `/admin/pengajuan/${cabang.id_cabang}/ban`;

        post(endpoint, {}, {
            onSuccess: () => setIsModalOpen(false),
        });
    };

    const getStatusLabel = (status) => {
        if (!status) return '...';
        if (status === 'approved') return 'SETUJUI';
        if (status === 'banned') return 'TOLAK & BANNED';
        if (status === 'pending') return 'PENDING';
        return status.toUpperCase();
    };

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title={`Detail Pengajuan - ${cabang?.nama_cabang || '...'}`} />

            {/* Sidebar tetap di sisi kiri */}
            <Sidebar />

            {/* Main Content Area */}
            <main className="flex-1 p-8 transition-all duration-300">

                {/* Header Section */}
                <div className="max-w-6xl mx-auto mb-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                            <Link
                                href={backRoute}
                                className="p-3 bg-slate-800/50 hover:bg-slate-700 rounded-2xl border border-slate-700/50 transition-all group"
                            >
                                <ArrowLeft size={20} className="text-white group-hover:-translate-x-1 transition-transform" />
                            </Link>
                            <div>
                                <h1 className="text-2xl font-black text-white tracking-tight">Detail Pengajuan</h1>
                                <p className="text-slate-500 text-sm flex items-center gap-2">
                                    <Info size={14} /> Manajemen operasional dan verifikasi berkas toko.
                                </p>
                            </div>
                        </div>

                        {/* Badge Status Saat Ini */}
                        <div className={`px-5 py-2 rounded-full border-[3px] text-[10px] font-black uppercase tracking-[0.2em] shadow-lg ${
                            cabang?.status_approval === 'approved' || cabang?.status_approval === 'aktif' ? 'bg-green-500/10 border-green-500/20 text-green-500' :
                            cabang?.status_approval === 'banned' ? 'bg-red-500/10 border-red-500/20 text-red-500' :
                            'bg-orange-500/10 border-orange-500/20 text-orange-500'
                        }`}>
                            {cabang?.status_approval || 'PENDING'}
                        </div>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* KIRI: Informasi Utama */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-[#031225] border border-slate-800 rounded-[2.5rem] p-6 shadow-2xl relative overflow-hidden group">
                            <div className="w-full h-48 bg-slate-800 rounded-3xl mb-6 overflow-hidden border border-slate-700/50 relative">
                                {cabang?.gambar ? (
                                    <img src={cabang.gambar} className="w-full h-full object-cover" alt="Banner Cabang" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-[#031225]">
                                        <Store size={64} className="text-slate-700 opacity-20" />
                                    </div>
                                )}
                                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#2563eb] text-white text-[9px] font-black px-5 py-1.5 rounded-full border-[4px] border-[#031225] uppercase tracking-widest shadow-lg">
                                    CABANG
                                </div>
                            </div>

                            <h2 className="text-xl font-black text-white mb-1">{cabang?.nama_cabang || '-'}</h2>
                            <p className="text-blue-400 text-sm font-bold mb-6 flex items-center gap-2">
                                <ShieldCheck size={16} /> {toko?.nama_toko || '-'}
                            </p>

                            <div className="space-y-4 pt-6 border-t border-slate-800/50">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-slate-800/50 rounded-xl text-slate-500"><MapPin size={18} /></div>
                                    <p className="text-sm text-slate-400 leading-relaxed">{cabang?.alamat_lengkap || '-'}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-slate-800/50 rounded-xl text-slate-500"><Phone size={18} /></div>
                                    <p className="text-sm text-slate-400 font-mono">{cabang?.no_telp_cabang || '-'}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-2 bg-slate-800/50 rounded-xl text-slate-500"><Calendar size={18} /></div>
                                    <p className="text-sm text-slate-400">Didaftarkan: {cabang?.created_at ? new Date(cabang.created_at).toLocaleDateString('id-ID') : '-'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Info Pemilik */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[2rem] p-6">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-5">Identitas Pemilik</h3>
                            <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-slate-800/50">
                                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white font-black border border-slate-700/50">
                                    {owner?.gambar_profile ? (
                                        <img src={owner.gambar_profile} className="w-full h-full object-cover rounded-xl" alt="Profile" />
                                    ) : (owner?.nama?.charAt(0) || 'U')}
                                </div>
                                <div>
                                    <p className="font-bold text-white leading-none mb-1">{owner?.nama || 'Unknown'}</p>
                                    <p className="text-xs text-slate-500">{owner?.email || '-'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* KANAN: Dokumen & Tombol Aksi */}
                    <div className="lg:col-span-8 space-y-6">

                        {/* Deskripsi & Dokumen */}
                        <div className="bg-[#031225] border border-slate-800 rounded-[2.5rem] p-8">
                            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span> Deskripsi Usaha
                            </h3>
                            <p className="text-slate-400 leading-relaxed mb-10 italic">
                                "{toko?.deskripsi || 'Tidak ada deskripsi yang ditambahkan oleh pemilik.'}"
                            </p>

                            <h3 className="text-lg font-black text-white mb-5 flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-orange-500 rounded-full"></span> Berkas Legalitas
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {toko?.surat_izin_usaha ? (
                                    <a
                                        href={toko.surat_izin_usaha}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between p-5 bg-slate-900/50 border border-slate-800 rounded-3xl hover:border-blue-500/50 transition-all group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                                                <FileText size={24} />
                                            </div>
                                            <div>
                                                <span className="block text-sm font-bold text-white">Surat Izin Usaha</span>
                                                <span className="text-[10px] text-slate-500 uppercase font-black">Dokumen Digital</span>
                                            </div>
                                        </div>
                                        <ExternalLink size={18} className="text-slate-700 group-hover:text-blue-500" />
                                    </a>
                                ) : (
                                    <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-3xl text-slate-500 text-sm italic">
                                        Berkas belum diunggah.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* MODERASI PANEL (Logika Adaptif Tombol) */}
                        <div className="bg-slate-900/20 border-2 border-dashed border-slate-800 rounded-[2.5rem] p-8">
                            <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em] mb-6 text-center">Panel Keputusan Admin</h3>
                            <div className="flex flex-wrap items-center justify-center gap-4">

                                {/* Tombol untuk Tab PENDING */}
                                {fromStatus === 'pending' && (
                                    <>
                                        <button
                                            disabled={processing}
                                            onClick={() => openConfirmModal('approved')}
                                            className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-green-900/20 flex items-center gap-3"
                                        >
                                            <CheckCircle size={18} /> Setujui Toko
                                        </button>
                                        <button
                                            disabled={processing}
                                            onClick={() => openConfirmModal('banned')}
                                            className="px-8 py-4 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-600/20 rounded-2xl font-black flex text-xs gap-3 uppercase tracking-widest transition-all"
                                        >
                                            <XCircle size={18} /> Tolak & Banned
                                        </button>
                                    </>
                                )}

                                {/* Tombol untuk Tab APPROVED */}
                                {fromStatus === 'approved' && (
                                    <button
                                        disabled={processing}
                                        onClick={() => openConfirmModal('banned')}
                                        className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-3 shadow-xl shadow-red-900/20"
                                    >
                                        <ShieldCheck size={18} /> Cabut Izin & Banned
                                    </button>
                                )}

                                {/* Tombol untuk Tab BANNED */}
                                {fromStatus === 'banned' && (
                                    <>
                                        <button
                                            disabled={processing}
                                            onClick={() => openConfirmModal('approved')}
                                            className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-3 shadow-xl shadow-green-900/20"
                                        >
                                            <CheckCircle size={18} /> Pulihkan (Setujui)
                                        </button>
                                        <button
                                            disabled={processing}
                                            onClick={() => openConfirmModal('pending')}
                                            className="px-8 py-4 bg-orange-600/10 hover:bg-orange-600 text-orange-500 hover:text-white border border-orange-600/20 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-3"
                                        >
                                            <Clock size={18} /> Kembalikan ke Pending
                                        </button>
                                    </>
                                )}

                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal Konfirmasi */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Konfirmasi Tindakan"
                footer={
                    <>
                        <Button
                            variant="dark"
                            className="w-auto px-6"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            variant={pendingStatus === 'approved' ? 'warning' : pendingStatus === 'banned' ? 'danger' : 'primary'}
                            className="w-auto px-6"
                            onClick={handleConfirmAction}
                            disabled={processing}
                        >
                            {processing ? 'Memproses...' : 'Ya, Lanjutkan'}
                        </Button>
                    </>
                }
            >
                <div className="text-center py-4">
                    <p className="text-slate-300 mb-2">Apakah Anda yakin ingin mengubah status pengajuan ini menjadi:</p>
                    <p className="text-xl font-black text-white uppercase tracking-widest">
                        {getStatusLabel(pendingStatus)}
                    </p>
                    <p className="text-slate-500 text-xs mt-4">Tindakan ini akan langsung memperbarui status di sistem.</p>
                </div>
            </Modal>
        </div>
    );
};

export default DetailPengajuan;
