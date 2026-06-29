import React, { useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import {
    LayoutDashboard,
    Users,
    ClipboardList,
    Store,
    Settings,
    LogOut,
    UserCircle,
    ChevronRight,
    Menu,
    X,
} from "lucide-react";
import Modal from "@/Components/Modal";

export default function Sidebar() {
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const { props, url } = usePage();
    const userData = props.user;
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        router.post("/logout");
    };

    const isActive = (path) => {
        if (!url) return false;
        const currentPath = url.split('?')[0];
        // Pastikan path diawali slash
        const normalizedPath = path.startsWith('/') ? path : `/${path}`;
        const normalizedCurrent = currentPath.startsWith('/') ? currentPath : `/${currentPath}`;
        
        return normalizedCurrent === normalizedPath || normalizedCurrent.startsWith(`${normalizedPath}/`);
    };

    // Helper untuk menu Daftar Toko yang mencakup beberapa rute
    const isTokoActive = isActive("/admin/daftartoko") || isActive("/admin/cabangtoko");

    return (
        <>
            {" "}
            {/* Ditambahkan fragment pembuka karena ada dua elemen tingkat atas (aside & overlay) */}
            <aside className="w-64 bg-[#031225] border-r border-slate-800 flex flex-col h-screen sticky top-0 font-sans shadow-2xl z-50">
                {/* Logo Section */}
                <div className="p-8 mb-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#ee7711] rounded-xl flex items-center justify-center shadow-lg shadow-orange-600/20 overflow-hidden">
                        <img 
                            src="/vendor/scribe/images/logo2.png" 
                            alt="Logo TeknisiKu" 
                            className="w-full h-full object-contain p-1.5" 
                        />
                    </div>
                    <div>
                        <h1 className="text-white text-xl font-black tracking-tight leading-none">
                            TeknisiKu
                        </h1>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">
                            Admin Dashboard
                        </p>
                    </div>
                </div>

                {/* Navigation Menus */}
                <nav className="flex-1 px-4 space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 px-4 text-opacity-60">
                        Main Menu
                    </p>

                    {/* Dashboard */}
                    <Link
                        href="/admin/dashboard"
                        className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/admin/dashboard") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                    >
                        <div className="flex items-center gap-3">
                            <LayoutDashboard
                                size={20}
                                className={
                                    isActive("/admin/dashboard")
                                        ? "text-white"
                                        : "text-slate-500 group-hover:text-orange-400"
                                }
                            />
                            <span className="text-sm">Dashboard</span>
                        </div>
                        {isActive("/admin/dashboard") && (
                            <ChevronRight size={14} />
                        )}
                    </Link>

                    {/* Daftar Pengguna */}
                    <Link
                        href="/admin/pengguna/admin"
                        className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/admin/pengguna") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                    >
                        <div className="flex items-center gap-3">
                            <Users
                                size={20}
                                className={
                                    isActive("/admin/pengguna/admin")
                                        ? "text-white"
                                        : "text-slate-500 group-hover:text-orange-400"
                                }
                            />
                            <span className="text-sm">Daftar Pengguna</span>
                        </div>
                        {isActive("/admin/pengguna/admin") && (
                            <ChevronRight size={14} />
                        )}
                    </Link>

                    {/* Pengajuan Toko */}
                    <Link
                        href="/admin/pengajuan"
                        className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/admin/pengajuan") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                    >
                        <div className="flex items-center gap-3">
                            <ClipboardList
                                size={20}
                                className={
                                    isActive("/admin/pengajuan")
                                        ? "text-white"
                                        : "text-slate-500 group-hover:text-orange-400"
                                }
                            />
                            <span className="text-sm">Pengajuan Toko</span>
                        </div>
                        {isActive("/admin/pengajuan") && (
                            <ChevronRight size={14} />
                        )}
                    </Link>

                    {/* Daftar Toko */}
                    <Link
                        href="/admin/daftartoko"
                        className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isTokoActive ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                    >
                        <div className="flex items-center gap-3">
                            <Store
                                size={20}
                                className={
                                    isTokoActive
                                        ? "text-white"
                                        : "text-slate-500 group-hover:text-orange-400"
                                }
                            />
                            <span className="text-sm">Daftar Toko</span>
                        </div>
                        {isTokoActive && (
                            <ChevronRight size={14} />
                        )}
                    </Link>

                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-8 mb-4 px-4 text-opacity-60">
                        System
                    </p>

                    {/* Pengaturan */}
                    <Link
                        href="/admin/pengaturan"
                        className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/admin/pengaturan") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                    >
                        <div className="flex items-center gap-3">
                            <Settings
                                size={20}
                                className={
                                    isActive("/admin/pengaturan")
                                        ? "text-white"
                                        : "text-slate-500 group-hover:text-orange-400"
                                }
                            />
                            <span className="text-sm">Pengaturan</span>
                        </div>
                        {isActive("/admin/pengaturan") && (
                            <ChevronRight size={14} />
                        )}
                    </Link>
                </nav>

                {/* User Profile & Logout Section */}
                <div className="p-4 border-t border-slate-800 bg-[#020b17]/50 backdrop-blur-sm">
                    <div className="flex items-center gap-3 mb-4 p-3 bg-slate-800/40 rounded-2xl border border-slate-700/50">
                        <div className="w-10 h-10 overflow-hidden rounded-xl border border-[#ee7711]/30 flex items-center justify-center bg-[#ee7711]/10 text-[#ee7711]">
                            {userData?.gambar_profile ? (
                                <img
                                    src={`${userData.gambar_profile}?t=${new Date().getTime()}`}
                                    alt={userData.nama}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <UserCircle size={24} />
                            )}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-white truncate">
                                {userData?.nama || "Administrator"}
                            </p>
                            <p className="text-[10px] font-black text-[#ee7711] uppercase tracking-tighter">
                                {userData?.role || "ADMIN"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowLogoutModal(true)}
                        className="w-full flex items-center gap-3 p-4 text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 text-sm font-bold border border-transparent hover:border-red-500/20 group"
                    >
                        <LogOut
                            size={20}
                            className="group-hover:-translate-x-1 transition-transform"
                        />
                        Logout Sistem
                    </button>
                </div>

                <Modal
                    isOpen={showLogoutModal}
                    onClose={() => setShowLogoutModal(false)}
                    title="Konfirmasi Logout"
                    footer={
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowLogoutModal(false)}
                                className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    }
                >
                    <p className="text-sm text-slate-300">
                        Apakah Anda yakin ingin keluar dari sistem{" "}
                        <strong>TeknisiKu</strong>? Sesi Anda akan diakhiri.
                    </p>
                </Modal>
            </aside>
            {/* Overlay untuk mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </>
    );
}
