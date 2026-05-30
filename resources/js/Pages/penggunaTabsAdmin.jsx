import React, { useState, useMemo } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import Modal from "@/Components/Modal";
import SearchBar from "@/Components/SearchBar";
import Header from "@/Components/Header";
import Table from "@/Components/Table";
import axios from "axios";
import Swal from "sweetalert2";
import Button from "@/Components/Button";
import { UserPlus, Trash2, Save, X } from "lucide-react";
import Pagination from "@/Components/Pagination";
import Badge from "@/Components/Badge";
import Copyright from "@/Components/Copyright";

export default function PenggunaTabsAdmin({
    usersFromBackend,
    Admin,
    Pengguna,
    Teknisi,
    Owner,
    user,
}) {
    const { url, props } = usePage();
    const token = props.auth?.token;

    const [showAddModal, setShowAddModal] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Form State untuk Tambah Admin
    const [formData, setFormData] = useState({
        nama: "",
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);

    const handleSaveAdmin = async () => {
        if (!formData.nama || !formData.email || !formData.password) {
            Swal.fire("Gagal", "Semua field wajib diisi", "error");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(
                "http://localhost:3000/api/admin/create-admin",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (response.status === 201) {
                Swal.fire(
                    "Berhasil",
                    "Akun admin baru telah dibuat",
                    "success",
                );
                setShowAddModal(false);
                setFormData({ nama: "", email: "", password: "" });
                router.reload({ only: ["usersFromBackend", "Admin"] });
            }
        } catch (error) {
            console.error("Create Admin Error:", error);
            const msg =
                error.response?.data?.message || "Gagal membuat akun admin";
            Swal.fire("Gagal", msg, "error");
        } finally {
            setLoading(false);
        }
    };

    const rawData = usersFromBackend ?? [];

    const filteredData = useMemo(() => {
        const filtered = rawData.filter((item) => {
            const name = (item.nama ?? item.name ?? "").toLowerCase();
            const email = (item.email ?? "").toLowerCase();
            return (
                name.includes(searchQuery.toLowerCase()) ||
                email.includes(searchQuery.toLowerCase())
            );
        });

        const processed = filtered.map((item) => {
            const isSelf =
                item.is_self ||
                (user?.id && item.id === user.id) ||
                (user?.email && item.email === user.email);
            return { ...item, is_self: !!isSelf };
        });

        return processed.sort((a, b) => {
            if (a.is_self && !b.is_self) return -1;
            if (!a.is_self && b.is_self) return 1;
            return 0;
        });
    }, [rawData, searchQuery, user]);

    // PAGINATION LOGIC
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentData = filteredData.slice(
        startIndex,
        startIndex + itemsPerPage,
    );

    const paginationLinks = useMemo(() => {
        const links = [];
        // Previous
        links.push({
            label: "&laquo; Previous",
            active: false,
            page: currentPage > 1 ? currentPage - 1 : undefined,
            url: currentPage > 1 ? "#" : null,
        });

        // Pages
        for (let i = 1; i <= totalPages; i++) {
            links.push({
                label: i.toString(),
                active: i === currentPage,
                page: i,
                url: "#",
            });
        }

        // Next
        links.push({
            label: "Next &raquo;",
            active: false,
            page: currentPage < totalPages ? currentPage + 1 : undefined,
            url: currentPage < totalPages ? "#" : null,
        });

        return links;
    }, [currentPage, totalPages]);

    const tabs = [
        { name: "Admin", href: "/admin/pengguna/admin", count: Admin ?? 0 },
        {
            name: "Pengguna",
            href: "/admin/pengguna/user",
            count: Pengguna ?? 0,
        },
        {
            name: "Teknisi",
            href: "/admin/pengguna/teknisi",
            count: Teknisi ?? 0,
        },
        { name: "Owner", href: "/admin/pengguna/owner", count: Owner ?? 0 },
    ];

    const confirmHapus = async () => {
        if (!confirmDelete) return;
        const targetId = confirmDelete.id_user || confirmDelete.id;

        try {
            const response = await axios.delete(
                `http://localhost:3000/api/admin/delete-admin/${targetId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (response.status === 200) {
                Swal.fire("Berhasil", "Akun admin telah dihapus", "success");
                setConfirmDelete(null);
                router.reload({ only: ["usersFromBackend", "Admin"] });
            }
        } catch (error) {
            console.error("Delete Admin Error:", error);
            const msg =
                error.response?.data?.message || "Gagal menghapus akun admin";
            Swal.fire("Gagal", msg, "error");
            setConfirmDelete(null);
        }
    };

    const tableHeaders = [
        { name: "NO", align: "center", width: "5%" },
        { name: "FOTO", align: "center", width: "10%" },
        { name: "NAMA & EMAIL", align: "left", width: "35%" },
        { name: "ROLE", align: "center", width: "15%" },
        { name: "VERIFIKASI", align: "center", width: "20%" },
        { name: "AKSI", align: "center", width: "15%" },
    ];

    return (
        <div className="flex bg-[#020b17] min-h-screen font-sans">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto flex flex-col justify-between">
                <div>
                    <div className="flex items-start justify-between">
                        <Header
                            title="Manajemen Pengguna"
                            subtitle="Kelola seluruh akun pelanggan dan teknisi dalam sistem."
                            backRoute={null}
                        />

                        {/* BUTTON TAMBAH MENGGUNAKAN KOMPONEN BARU */}
                        <div className="w-auto">
                            <Button
                                variant="warning"
                                icon={UserPlus}
                                onClick={() => setShowAddModal(true)}
                                className="px-6"
                            >
                                Tambah Admin
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex gap-6 border-b border-slate-800 md:border-none">
                            {tabs.map((tab, index) => {
                                const isActive =
                                    url === tab.href ||
                                    (url === "/admin/pengguna" &&
                                        tab.name === "Admin");
                                return (
                                    <Link
                                        key={index}
                                        href={tab.href}
                                        className={`pb-3 flex items-center gap-2 text-sm font-bold transition-all duration-200 border-b-2 -mb-[2px] ${
                                            isActive
                                                ? "text-[#ee7711] border-[#ee7711]"
                                                : "text-slate-400 border-transparent hover:text-white"
                                        }`}
                                    >
                                        {tab.name}
                                        <span
                                            className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                                                isActive
                                                    ? "bg-white text-black"
                                                    : "bg-slate-800 text-slate-300"
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="w-full md:w-80">
                            <SearchBar
                                value={searchQuery}
                                onChange={(val) => {
                                    setSearchQuery(val);
                                    setCurrentPage(1);
                                }}
                                placeholder="Cari nama atau email..."
                            />
                        </div>
                    </div>

                    <Table
                        headers={tableHeaders}
                        data={currentData}
                        renderRow={(row, index) => (
                            <>
                                <td className="p-4 text-center text-slate-500 text-xs font-bold">
                                    {startIndex + index + 1}
                                </td>

                                <td className="p-4">
                                    <div className="flex justify-center">
                                        {row.gambar_profile ? (
                                            <img
                                                src={row.gambar_profile}
                                                alt={row.nama}
                                                className="w-10 h-10 rounded-xl object-cover border border-slate-700 shadow-md"
                                            />
                                        ) : (
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-sm text-white font-bold shadow-inner border border-slate-700">
                                                {(row.nama ?? row.name ?? "?")
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                </td>

                                <td className="p-4">
                                    <div>
                                        <p className="text-white font-bold text-sm tracking-wide">
                                            {row.nama ?? row.name}
                                        </p>
                                        <p className="text-slate-500 text-xs mt-0.5">
                                            {row.email}
                                        </p>
                                    </div>
                                </td>

                                <td className="p-4 text-center">
                                    <Badge variant="success" className="ml-2">
                                        {row.role === "admin"
                                            ? "ADMIN"
                                            : row.role === "user"
                                            ? "PENGGUNA"
                                            : row.role === "teknisi"
                                            ? "TEKNISI"
                                            : row.role === "owner"
                                            ? "OWNER"
                                            : "UNKNOWN"}
                                    </Badge>
                                </td>

                                <td className="p-4 text-center">
                                    <div
                                        className={`flex items-center justify-center gap-2 ${
                                            row.verified || row.is_verified
                                                ? "text-[#00e676]"
                                                : "text-yellow-400"
                                        }`}
                                    >
                                        <div
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                row.verified || row.is_verified
                                                    ? "bg-[#00e676] shadow-[0_0_8px_rgba(0,230,118,0.6)]"
                                                    : "bg-yellow-400"
                                            }`}
                                        ></div>
                                        <span className="text-[10px] font-black uppercase tracking-widest">
                                            {row.verified || row.is_verified
                                                ? "VERIFIED"
                                                : "PENDING"}
                                        </span>
                                    </div>
                                </td>

                                <td className="p-4 text-center">
                                    {!row.is_self && (
                                        <Button
                                            onClick={() => setConfirmDelete(row)}
                                            variant="danger"
                                            icon={Trash2}
                                            className="w-auto px-4"
                                        >
                                            Hapus
                                        </Button>
                                    )}
                                </td>
                            </>
                        )}
                    />

                    {/* PAGINATION */}
                    <Pagination
                        links={paginationLinks}
                        onPageChange={(page) => setCurrentPage(page)}
                        totalItems={filteredData.length}
                        from={startIndex + 1}
                        to={Math.min(startIndex + itemsPerPage, filteredData.length)}
                    />
                </div>

                <div className="mt-12 text-center pb-4">
                    <Copyright />
                </div>
            </main>

            {/* MODAL TAMBAH ADMIN */}
            <Modal
                isOpen={showAddModal}
                onClose={() => !loading && setShowAddModal(false)}
                title="Tambah Akun Admin"
            >
                <div className="space-y-4 pt-2">
                    <p className="text-sm text-slate-400 mb-4">
                        Isi form di bawah ini untuk mendaftarkan akun
                        administrator baru.
                    </p>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            value={formData.nama}
                            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                            className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] outline-none text-sm"
                            placeholder="Masukkan nama..."
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] outline-none text-sm"
                            placeholder="admin@teknisiku.id"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase tracking-widest mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="w-full bg-[#031225] border border-slate-700 rounded-lg p-3 text-white focus:border-[#ee7711] outline-none text-sm"
                            placeholder="••••••••"
                        />
                    </div>

                    {/* BUTTON SIMPAN DI MODAL */}
                    <div className="flex justify-end gap-3 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => setShowAddModal(false)}
                            disabled={loading}
                            className="w-auto px-6 border-none"
                        >
                            Batal
                        </Button>
                        <Button
                            variant="warning"
                            icon={Save}
                            onClick={handleSaveAdmin}
                            disabled={loading}
                            className="w-auto px-6"
                        >
                            {loading ? "Menyimpan..." : "Simpan Admin"}
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* MODAL KONFIRMASI HAPUS */}
            <Modal
                isOpen={!!confirmDelete}
                onClose={() => setConfirmDelete(null)}
                title="Konfirmasi Hapus Admin"
            >
                <p className="text-sm text-slate-400 pt-2 leading-relaxed">
                    Kamu yakin ingin menghapus akun{" "}
                    <span className="text-white font-bold">
                        {confirmDelete?.nama ?? confirmDelete?.name}
                    </span>
                    ? Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="flex justify-end gap-3 mt-8">
                    <Button
                        variant="outline"
                        onClick={() => setConfirmDelete(null)}
                        className="w-auto px-6 border-none"
                    >
                        Batal
                    </Button>
                    <Button
                        variant="danger"
                        icon={Trash2}
                        onClick={confirmHapus}
                        className="w-auto px-6"
                    >
                        Ya, Hapus
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
