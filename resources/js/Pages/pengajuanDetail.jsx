import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import Sidebar from '@/Components/Sidebar';
import Header from '@/Components/Header';
import Modal from '@/Components/Modal';
import Button from '@/Components/Button';
import Badge from '@/Components/Badge';
import Copyright from '@/Components/Copyright';
import {
    Store, 
    MapPin, 
    Phone, 
    FileText, 
    CheckCircle,
    XCircle, 
    Clock, 
    ArrowLeft, 
    ExternalLink, 
    ShieldCheck,
    User as UserIcon, 
    Calendar, 
    Info,
    AlertTriangle,
    Mail,
    Globe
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

    // Parse koordinat_gps untuk peta
    const koordinat = cabang?.koordinat_gps || "";
    const mapUrl = koordinat && koordinat !== "-" && koordinat !== "null"
        ? `https://maps.google.com/maps?q=${koordinat}&z=15&output=embed`
        : null;

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Head title={`Detail Pengajuan - ${cabang?.nama_cabang || '...'}`} />
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <Header
                        title="Detail Pengajuan"
                        subtitle="Manajemen operasional dan verifikasi berkas toko."
                        backRoute={backRoute}
                    />

                    {/* STATUS BAR */}
                    <div className="mb-8 flex items-center justify-between bg-[#031225] border border-slate-800/60 rounded-2xl px-6 py-4 shadow-lg">
                        <div className="flex items-center gap-3">
                            <Clock size={20} className="text-[#ee7711]" />
                            <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Status Saat Ini:</span>
                        </div>
                        <div className={`px-4 py-1.5 rounded-lg border text-[10px] font-black uppercase tracking-widest shadow-lg ${
                            cabang?.status_approval === 'approved' || cabang?.status_approval === 'aktif' ? 'bg-green-500/10 border-green-500/20 text-green-500 shadow-green-500/5' :
                            cabang?.status_approval === 'banned' ? 'bg-red-500/10 border-red-500/20 text-red-500 shadow-red-500/5' :
                            'bg-orange-500/10 border-orange-500/20 text-orange-500 shadow-orange-500/5'
                        }`}>
                            {cabang?.status_approval || 'PENDING'}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* ── KOLOM KIRI: INFO CABANG ── */}
                        <div className="lg:col-span-1 space-y-6">
                            {/* Card Utama Cabang */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-6 shadow-2xl relative overflow-hidden group">
                                <div className="w-full h-48 bg-slate-800 rounded-2xl mb-6 overflow-hidden border border-slate-700/50 relative">
                                    {cabang?.gambar ? (
                                        <img src={cabang.gambar} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Banner Cabang" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-[#031225]">
                                            <Store size={48} className="text-slate-700 opacity-20" />
                                        </div>
                                    )}
                                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#2563eb] text-white text-[9px] font-black px-5 py-1.5 rounded-full border-[4px] border-[#031225] uppercase tracking-widest shadow-lg">
                                        CABANG
                                    </div>
                                </div>

                                <h2 className="text-xl font-black text-white mb-1 tracking-tight">{cabang?.nama_cabang || '-'}</h2>
                                <p className="text-[#ee7711] text-xs font-bold mb-6 flex items-center gap-2">
                                    <ShieldCheck size={14} /> {toko?.nama_toko || '-'}
                                </p>

                                <div className="space-y-4 pt-6 border-t border-slate-800/50">
                                    <div className="flex items-start gap-4 group">
                                        <div className="p-2.5 bg-slate-800/50 rounded-xl text-slate-500 border border-slate-700/50 group-hover:border-[#ee7711]/30 transition-colors"><MapPin size={18} /></div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Alamat</p>
                                            <p className="text-xs text-white leading-relaxed font-bold mt-0.5">{cabang?.alamat_lengkap || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 group">
                                        <div className="p-2.5 bg-slate-800/50 rounded-xl text-slate-500 border border-slate-700/50 group-hover:border-[#ee7711]/30 transition-colors"><Phone size={18} /></div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Telepon</p>
                                            <p className="text-xs text-white font-bold mt-0.5">{cabang?.no_telp_cabang || '-'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 group">
                                        <div className="p-2.5 bg-slate-800/50 rounded-xl text-slate-500 border border-slate-700/50 group-hover:border-[#ee7711]/30 transition-colors"><Calendar size={18} /></div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-black">Pendaftaran</p>
                                            <p className="text-xs text-white font-bold mt-0.5">{cabang?.created_at ? new Date(cabang.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Info Pemilik */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[28px] p-6 shadow-xl">
                                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-5 flex items-center gap-2">
                                    <UserIcon size={14} className="text-[#ee7711]" /> Identitas Pemilik
                                </h3>
                                <div className="flex items-center gap-4 bg-[#020b17]/50 p-4 rounded-2xl border border-slate-800/50">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white font-black border border-slate-700/50 overflow-hidden shrink-0">
                                        {owner?.gambar_profile ? (
                                            <img src={owner.gambar_profile} className="w-full h-full object-cover" alt="Profile" />
                                        ) : (
                                            <span className="text-lg">{owner?.nama?.charAt(0) || 'U'}</span>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-white text-sm truncate">{owner?.nama || 'Unknown'}</p>
                                        <p className="text-[10px] text-slate-500 font-bold truncate">{owner?.email || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── KOLOM KANAN: DOKUMEN & MAP ── */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Deskripsi & Dokumen */}
                            <div className="bg-[#031225] border border-slate-800/60 rounded-[32px] p-8 shadow-xl">
                                <div className="mb-10">
                                    <h3 className="text-xs font-black text-white mb-4 flex items-center gap-3 uppercase tracking-[0.2em]">
                                        <span className="w-1.5 h-6 bg-[#ee7711] rounded-full"></span> Deskripsi Usaha
                                    </h3>
                                    <div className="bg-[#020b17]/30 p-5 rounded-2xl border border-slate-800/50">
                                        <p className="text-slate-400 text-sm leading-relaxed italic">
                                            "{toko?.deskripsi || 'Tidak ada deskripsi yang ditambahkan oleh pemilik.'}"
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <h3 className="text-xs font-black text-white mb-5 flex items-center gap-3 uppercase tracking-[0.2em]">
                                        <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span> Berkas Legalitas
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {toko?.surat_izin_usaha ? (
                                            <a
                                                href={toko.surat_izin_usaha}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between p-5 bg-[#020b17]/50 border border-slate-800 rounded-2xl hover:border-[#ee7711]/50 transition-all group"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500 group-hover:scale-110 transition-transform">
                                                        <FileText size={24} />
                                                    </div>
                                                    <div>
                                                        <span className="block text-[11px] font-black text-white uppercase tracking-wider">Surat Izin Usaha</span>
                                                        <span className="text-[9px] text-slate-500 uppercase font-black">Digital Document</span>
                                                    </div>
                                                </div>
                                                <ExternalLink size={18} className="text-slate-700 group-hover:text-[#ee7711] transition-colors" />
                                            </a>
                                        ) : (
                                            <div className="flex items-center gap-4 p-5 bg-[#020b17]/20 border border-dashed border-slate-800 rounded-2xl text-slate-600">
                                                <AlertTriangle size={20} />
                                                <span className="text-xs font-bold italic">Berkas belum diunggah</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* MAP SECTION */}
                                <div>
                                    <h3 className="text-xs font-black text-white mb-5 flex items-center gap-3 uppercase tracking-[0.2em]">
                                        <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span> Lokasi Geografis
                                    </h3>
                                    {mapUrl ? (
                                        <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative">
                                            <iframe
                                                width="100%"
                                                height="300"
                                                frameBorder="0"
                                                scrolling="no"
                                                marginHeight="0"
                                                marginWidth="0"
                                                src={mapUrl}
                                                className="grayscale-[0.2] contrast-[1.1] opacity-90"
                                            ></iframe>
                                            <div className="absolute top-4 right-4 flex gap-2">
                                                <a 
                                                    href={`https://www.google.com/maps/search/?api=1&query=${koordinat}`}
                                                    target="_blank"
                                                    className="bg-[#031225] border border-slate-700 p-2 rounded-lg text-white hover:bg-slate-800 transition-colors shadow-xl"
                                                >
                                                    <Globe size={16} />
                                                </a>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-12 bg-[#020b17]/20 border border-dashed border-slate-800 rounded-2xl text-center">
                                            <MapPin size={32} className="text-slate-800 mb-3" />
                                            <p className="text-slate-600 text-xs font-bold uppercase tracking-widest">Koordinat GPS tidak tersedia</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* MODERASI PANEL */}
                            {fromStatus === 'pending' && (
                                <div className="bg-[#031225] border-2 border-dashed border-slate-800 rounded-[32px] p-8 text-center shadow-xl">
                                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6 italic">Panel Keputusan Admin</h3>
                                    <div className="flex flex-wrap items-center justify-center gap-4">
                                        <button
                                            disabled={processing}
                                            onClick={() => openConfirmModal('approved')}
                                            className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-green-900/20 flex items-center gap-3 active:scale-95"
                                        >
                                            <CheckCircle size={18} /> Setujui Toko
                                        </button>
                                        <button
                                            disabled={processing}
                                            onClick={() => openConfirmModal('banned')}
                                            className="px-8 py-4 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-600/20 rounded-2xl font-black flex text-xs gap-3 uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-red-900/10"
                                        >
                                            <XCircle size={18} /> Tolak & Banned
                                        </button>
                                    </div>
                                </div>
                            )}

                            {fromStatus !== 'pending' && (
                                <div className="bg-[#031225] border border-slate-800 rounded-[32px] p-8 text-center shadow-lg">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className={`p-4 rounded-full ${fromStatus === 'approved' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                                            <ShieldCheck size={32} className={fromStatus === 'approved' ? 'text-green-500/40' : 'text-red-500/40'} />
                                        </div>
                                        <div>
                                            <p className="text-slate-400 font-black text-xs uppercase tracking-widest">
                                                Keputusan Permanen
                                            </p>
                                            <p className="text-slate-600 text-[10px] mt-2 font-bold max-w-[280px] mx-auto leading-relaxed">
                                                Moderasi telah selesai dilakukan. Status ini bersifat final dan telah tercatat dalam sistem audit.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>

            {/* Modal Konfirmasi */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Konfirmasi Tindakan"
                footer={
                    <div className="flex gap-3 justify-end w-full">
                        <Button
                            variant="dark"
                            className="w-auto px-6 rounded-xl border border-slate-700"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Batal
                        </Button>
                        <Button
                            variant={pendingStatus === 'approved' ? 'warning' : pendingStatus === 'banned' ? 'danger' : 'primary'}
                            className="w-auto px-6 rounded-xl shadow-xl shadow-slate-900/50"
                            onClick={handleConfirmAction}
                            disabled={processing}
                        >
                            {processing ? 'Memproses...' : 'Ya, Lanjutkan'}
                        </Button>
                    </div>
                }
            >
                <div className="text-center py-6 px-4">
                    <div className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center ${pendingStatus === 'approved' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {pendingStatus === 'approved' ? <CheckCircle size={32} /> : <XCircle size={32} />}
                    </div>
                    <p className="text-slate-400 text-sm mb-2 font-bold">Apakah Anda yakin ingin mengubah status menjadi:</p>
                    <p className="text-xl font-black text-white uppercase tracking-[0.2em] mb-4">
                        {getStatusLabel(pendingStatus)}
                    </p>
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                        <p className="text-slate-500 text-[11px] leading-relaxed">
                            Pastikan Anda telah memeriksa semua dokumen legalitas dan keaslian data sebelum mengambil tindakan ini. Tindakan ini tidak dapat dibatalkan secara otomatis.
                        </p>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default DetailPengajuan;
