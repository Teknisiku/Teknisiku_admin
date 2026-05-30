import React, { useState, useEffect } from "react";
import { Head, usePage, useForm, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Modal from "@/Components/Modal"; // Pastikan path ini sesuai dengan lokasi Modal.jsx kamu
import {
    User,
    Lock,
    Camera,
    Mail,
    ShieldCheck,
    Save,
    KeyRound,
    AlertCircle,
    Trash2,
    AlertTriangle,
} from "lucide-react";

export default function Pengaturan() {
    const { props } = usePage();
    const user = props.auth?.user || props.user;

    // --- State untuk Modal Konfirmasi Hapus ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Form untuk Profil
    const {
        data: profileData,
        setData: setProfileData,
        post: postProfile,
        processing: profileProcessing,
        errors: profileErrors,
    } = useForm({
        nama: user?.nama || "",
        gambar_profile: null,
    });

    // Form untuk Password
    const {
        data: passwordData,
        setData: setPasswordData,
        post: postPassword,
        processing: passwordProcessing,
        reset: resetPassword,
        errors: passwordErrors,
    } = useForm({
        password: "",
        password_confirmation: "",
    });

    // State untuk handle preview foto profil
    const [preview, setPreview] = useState(user?.gambar_profile);

    // Sinkronkan state saat data user berubah
    useEffect(() => {
        if (user) {
            setPreview(user.gambar_profile);
            setProfileData((prevData) => ({
                ...prevData,
                nama: user.nama || "",
            }));
        }
    }, [user]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileData("gambar_profile", file);
            const imageUrl = URL.createObjectURL(file);
            setPreview(imageUrl);
        }
    };

    const submitProfile = (e) => {
        e.preventDefault();
        postProfile("/admin/update-profile", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () =>
                setTimeout(() => alert("Profil berhasil diperbarui"), 100),
        });
    };

    // --- Fungsi Eksekusi Hapus Foto ---
    const handleConfirmDelete = () => {
        setIsDeleting(true);
        router.post(
            "/admin/delete-profile-picture",
            {},
            {
                onSuccess: () => {
                    setIsDeleting(false);
                    setIsModalOpen(false); // Tutup modal setelah berhasil
                    setTimeout(
                        () => alert("Foto profil berhasil dihapus"),
                        100,
                    );
                },
                onError: () => {
                    setIsDeleting(false);
                    setIsModalOpen(false);
                },
                preserveScroll: true,
            },
        );
    };

    const submitPassword = (e) => {
        e.preventDefault();
        postPassword("/admin/change-password", {
            onSuccess: () => {
                resetPassword();
                setTimeout(() => alert("Password berhasil diperbarui"), 100);
            },
        });
    };

    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Pengaturan Sistem" />

            {/* Sidebar Kiri */}
            <Sidebar />

            {/* Konten Utama */}
            <main className="flex-1">
                <div className="p-8 max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-10">
                        <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-3">
                            <div className="w-2 h-8 bg-[#ee7711] rounded-full"></div>
                            Pengaturan Sistem
                        </h1>
                        <p className="text-slate-400 text-sm ml-5">
                            Kelola informasi profil administrator dan
                            konfigurasi keamanan akun TeknisiKu.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* SEKSI 1: INFORMASI PROFIL */}
                        <section className="bg-[#031225] border border-slate-800 rounded-3xl p-8 shadow-2xl">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-white font-bold flex items-center gap-2">
                                    <User
                                        className="text-[#ee7711]"
                                        size={20}
                                    />
                                    Profil Administrator
                                </h3>
                                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full font-bold uppercase tracking-widest border border-emerald-500/20">
                                    Active
                                </span>
                            </div>

                            <div className="space-y-6">
                                {/* Upload Avatar */}
                                <div className="flex flex-col items-center mb-8">
                                    <div className="relative group">
                                        <div className="w-28 h-28 rounded-3xl overflow-hidden border-2 border-slate-800 bg-[#020b17] flex items-center justify-center shadow-inner">
                                            {preview ? (
                                                <img
                                                    src={preview}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                                                />
                                            ) : (
                                                <User
                                                    className="text-slate-700"
                                                    size={48}
                                                />
                                            )}
                                        </div>
                                        <label className="absolute -bottom-2 -right-2 bg-[#ee7711] p-2.5 rounded-xl cursor-pointer shadow-xl hover:bg-orange-600 transition-all hover:scale-110 active:scale-95">
                                            <Camera
                                                size={18}
                                                className="text-white"
                                            />
                                            <input
                                                type="file"
                                                className="hidden"
                                                onChange={handleImageChange}
                                                accept="image/*"
                                            />
                                        </label>

                                        {user?.gambar_profile && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setIsModalOpen(true)
                                                } // Membuka Modal
                                                className="absolute -bottom-2 -left-2 bg-red-500 p-2.5 rounded-xl shadow-xl hover:bg-red-600 transition-all hover:scale-110 active:scale-95 text-white"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-4 tracking-widest">
                                        Ubah Foto Profil
                                    </p>
                                </div>

                                {/* Nama Input */}
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">
                                        Nama Lengkap
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Riko Gembel"
                                        value={profileData.nama}
                                        onChange={(e) =>
                                            setProfileData(
                                                "nama",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full bg-[#020b17] border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711]/20 transition-all"
                                    />
                                    {profileErrors.nama && (
                                        <p className="text-red-500 text-[10px] mt-1">
                                            {profileErrors.nama}
                                        </p>
                                    )}
                                </div>

                                {/* Email Input (READ ONLY) */}
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2 flex items-center gap-2">
                                        Email Address{" "}
                                        <ShieldCheck
                                            size={12}
                                            className="text-emerald-500"
                                        />
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="email"
                                            value={
                                                user?.email ||
                                                "admin@teknisiku.id"
                                            }
                                            readOnly
                                            className="w-full bg-[#020b17]/60 border border-slate-800/50 rounded-xl px-4 py-3.5 text-sm text-slate-500 cursor-not-allowed outline-none italic"
                                        />
                                        <Mail
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-700"
                                            size={16}
                                        />
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-2">
                                        <AlertCircle
                                            size={10}
                                            className="text-slate-600"
                                        />
                                        <p className="text-[9px] text-slate-600 font-medium">
                                            Email utama tidak dapat diubah untuk
                                            keamanan audit.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={submitProfile}
                                    disabled={profileProcessing}
                                    className="w-full bg-[#ee7711] text-white px-6 py-4 rounded-xl text-sm font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-600 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
                                >
                                    <Save size={18} />
                                    {profileProcessing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </button>
                            </div>
                        </section>

                        {/* SEKSI 2: KEAMANAN (GANTI PASSWORD) */}
                        <section className="bg-[#031225] border border-slate-800 rounded-3xl p-8 shadow-2xl">
                            <h3 className="text-white font-bold mb-8 flex items-center gap-2">
                                <Lock className="text-[#ee7711]" size={20} />
                                Keamanan Akun
                            </h3>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">
                                        Password Saat Ini
                                    </label>
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        className="w-full bg-[#020b17] border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711]/20 transition-all"
                                    />
                                </div>

                                <div className="h-px bg-slate-800/50 my-2"></div>

                                <div>
                                    <label className="text-[10px] font-black text-[#ee7711] uppercase tracking-widest block mb-2">
                                        Password Baru
                                    </label>
                                    <input
                                        type="password"
                                        placeholder="Masukkan password baru"
                                        value={passwordData.password}
                                        onChange={(e) =>
                                            setPasswordData(
                                                "password",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full bg-[#020b17] border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711]/20 transition-all"
                                    />
                                    {passwordErrors.password && (
                                        <p className="text-red-500 text-[10px] mt-1">
                                            {passwordErrors.password}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">
                                        Konfirmasi Password Baru
                                    </label>
                                    <input
                                        type="password"
                                        placeholder="Ulangi password baru"
                                        value={
                                            passwordData.password_confirmation
                                        }
                                        onChange={(e) =>
                                            setPasswordData(
                                                "password_confirmation",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full bg-[#020b17] border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-[#ee7711] focus:ring-1 focus:ring-[#ee7711]/20 transition-all"
                                    />
                                </div>

                                <div className="p-4 bg-orange-500/5 border border-orange-500/10 rounded-2xl flex gap-3">
                                    <AlertCircle
                                        className="text-orange-500 shrink-0"
                                        size={16}
                                    />
                                    <p className="text-[10px] text-orange-400/80 leading-relaxed font-medium">
                                        Mengganti password akan mengakhiri semua
                                        sesi aktif lainnya. Pastikan password
                                        baru Anda sulit ditebak namun mudah
                                        diingat.
                                    </p>
                                </div>

                                <button
                                    onClick={submitPassword}
                                    disabled={passwordProcessing}
                                    className="w-full bg-transparent border border-slate-700 text-white hover:bg-slate-800 px-6 py-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    <KeyRound size={18} />
                                    {passwordProcessing
                                        ? "Memproses..."
                                        : "Perbarui Kata Sandi"}
                                </button>
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            {/* --- MODAL KONFIRMASI HAPUS FOTO --- */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => !isDeleting && setIsModalOpen(false)}
                title="Hapus Foto Profil"
                footer={
                    <div className="flex justify-end gap-3 w-full">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            disabled={isDeleting}
                            className="px-4 py-2 text-sm font-semibold text-slate-400 hover:text-white transition-colors disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                            className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-lg shadow-red-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            {isDeleting ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <Trash2 size={16} />
                            )}
                            {isDeleting ? "Menghapus..." : "Ya, Hapus Foto"}
                        </button>
                    </div>
                }
            >
                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center text-red-500">
                        <AlertTriangle size={32} />
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-1">
                            Konfirmasi Penghapusan
                        </h4>
                        <p className="text-sm text-slate-400 leading-relaxed">
                            Apakah Anda yakin ingin menghapus foto profil? Anda
                            akan kembali menggunakan avatar default sistem.
                        </p>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
