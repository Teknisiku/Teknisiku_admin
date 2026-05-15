import React, { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import {
    LayoutDashboard,
    ClipboardList,
    Store,
    Settings,
    LogOut,
    UserCircle,
    ChevronRight,
    Menu,
    X,
} from "lucide-react";

export default function Sidebar() {
    const { props, url } = usePage();
    const userData = props.user;
    const [isOpen, setIsOpen] = useState(false);

    const isActive = (path) => url.startsWith(path);

    return (
        <>
            {/* Mobile Toggle */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-[#ee7711] rounded-lg text-white shadow-lg"
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <aside className={`
                fixed lg:sticky top-0 left-0 z-40
                w-64 bg-[#031225] border-r border-slate-800 flex flex-col h-screen
                font-sans shadow-2xl transition-transform duration-300
                ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
            `}>
            {/* Logo Section */}
            <div className="p-8 mb-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-[#ee7711] rounded-xl flex items-center justify-center font-black text-white text-xl shadow-lg shadow-orange-600/20">
                    T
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

                <Link
                    href="/dashboard"
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/dashboard") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                >
                    <div className="flex items-center gap-3">
                        <LayoutDashboard
                            size={20}
                            className={
                                isActive("/dashboard")
                                    ? "text-white"
                                    : "text-slate-500 group-hover:text-orange-400"
                            }
                        />
                        <span className="text-sm">Dashboard</span>
                    </div>
                    {isActive("/dashboard") && <ChevronRight size={14} />}
                </Link>

                <Link
                    href="/daftarpengguna"
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/daftarpengguna") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                >
                    <div className="flex items-center gap-3">
                        <Store
                            size={20}
                            className={
                                isActive("/daftarpengguna")
                                    ? "text-white"
                                    : "text-slate-500 group-hover:text-orange-400"
                            }
                        />
                        <span className="text-sm">daftar pengguna</span>
                    </div>
                    {isActive("/daftarpengguna") && <ChevronRight size={14} />}
                </Link>

                <Link
                    href="/pengajuan"
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/pengajuan") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                >
                    <div className="flex items-center gap-3">
                        <Store
                            size={20}
                            className={
                                isActive("/pengajuan")
                                    ? "text-white"
                                    : "text-slate-500 group-hover:text-orange-400"
                            }
                        />
                        <span className="text-sm">Pengajuan Toko</span>
                    </div>
                    {isActive("/cabang") && <ChevronRight size={14} />}
                </Link>

                <Link
                    href="/daftartoko"
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/daftartoko") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                >
                    <div className="flex items-center gap-3">
                        <Store
                            size={20}
                            className={
                                isActive("/daftartoko")
                                    ? "text-white"
                                    : "text-slate-500 group-hover:text-orange-400"
                            }
                        />
                        <span className="text-sm">Daftar Toko</span>
                    </div>
                    {isActive("/daftartoko") && <ChevronRight size={14} />}
                </Link>

                <Link
                    href="/pengaturan"
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 group ${isActive("/pengaturan") ? "bg-[#ee7711] text-white font-bold shadow-lg shadow-orange-600/20" : "text-slate-400 hover:bg-slate-800/50 hover:text-white"}`}
                >
                    <div className="flex items-center gap-3">
                        <Settings
                            size={20}
                            className={
                                isActive("/pengaturan")
                                    ? "text-white"
                                    : "text-slate-500 group-hover:text-orange-400"
                            }
                        />
                        <span className="text-sm">Pengaturan</span>
                    </div>
                    {isActive("/pengaturan") && <ChevronRight size={14} />}
                </Link>
            </nav>

            {/* User Profile & Logout Section (Paling Bawah) */}
            <div className="p-4 border-t border-slate-800 bg-[#020b17]/50 backdrop-blur-sm">
                {/* User Info Card */}
                <div className="flex items-center gap-3 mb-4 p-3 bg-slate-800/40 rounded-2xl border border-slate-700/50">
                    <div className="w-10 h-10 overflow-hidden rounded-xl border border-[#ee7711]/30 flex items-center justify-center bg-[#ee7711]/10 text-[#ee7711]">
                        {userData?.gambar_profile ? (
                            <img
                                // Tambahkan timestamp agar browser tidak mengambil gambar lama dari cache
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
                            {userData?.role || "Admin"}
                        </p>
                    </div>
                </div>

                {/* Logout Button */}
                <Link
                    method="post"
                    href="/logout"
                    as="button"
                    className="w-full flex items-center gap-3 p-4 text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 text-sm font-bold border border-transparent hover:border-red-500/20 group"
                >
                    <LogOut
                        size={20}
                        className="group-hover:-translate-x-1 transition-transform"
                    />
                    Logout Sistem
                </Link>
            </div>
        </aside>

        {/* Overlay untuk mobile saat sidebar terbuka */}
        {isOpen && (
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
                onClick={() => setIsOpen(false)}
            />
        )}
        </>
    );
}
