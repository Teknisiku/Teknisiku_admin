import React from "react";
import { Head, usePage } from "@inertiajs/react";
import Sidebar from "@/Components/Sidebar";
import TabsBar from "@/Components/TabsBar";
import Table from "@/Components/Table";
import Pagination from "@/Components/Pagination";
import Copyright from "@/Components/Copyright";
import Button from "@/Components/Button";
import { Plus } from "lucide-react";
import Badge from "@/Components/Badge";
;

export default function DaftarPengguna({
    Admin,
    Pengguna,
    Teknisi,
    Owner,
    auth,
    usersFromBackend,
}) {
    const { props } = usePage();
    const { url } = usePage();
    // const user = props.user;
    const user = auth?.user;

    const navigationTabs = [
        {
            label: "Admin",
            count: Admin ?? 0,
            href: "/admin/pengguna/admin",
            isActive: url === "/admin/pengguna/admin",
        },
        {
            label: "Pengguna",
            count: Pengguna ?? 0,
            href: "/admin/pengguna/user",
            isActive: url === "/admin/pengguna/user",
        },
        {
            label: "Teknisi",
            count: Teknisi ?? 0,
            href: "/admin/pengguna/teknisi",
            isActive: url === "/admin/pengguna/teknisi",
        },
        {
            label: "Owner",
            count: Owner ?? 0,
            href: "/admin/pengguna/owner",
            isActive: url === "/admin/pengguna/owner",
        },
    ];

    const headers = ["Nama & Email", "Role", "Verifikasi", "Aksi"];
    const tableData = usersFromBackend?.map((user) => ({
        nama: user.name,
        email: user.email,
        role: user.role_name,
        verified: user.is_verified,
        initial: user.name.charAt(0),
    }));
    
    return (
        <div className="flex min-h-screen bg-[#020b17]">
            <Head title="Daftar Pengguna" />

            {/* Sidebar di Kiri */}
            <Sidebar />

            {/* Konten Utama */}
            <main className="flex-1">
                <div className="p-8">
                    <div className="mb-8 flex justify-between items-end">
                        <div>
                            <h1 className="text-2xl font-bold text-white mb-2">
                                Manajemen Pengguna Admin
                            </h1>
                            <p className="text-slate-400 text-sm">
                                Kelola seluruh akun pelanggan dan teknisi dalam
                                sistem.
                            </p>
                        </div>
                            <div className="w-[200px]">
                                <Button
                                    variant="warning"
                                    className="flex items-center gap-2"
                                >
                                    <Plus size={18} />
                                    Tambah Pengguna
                                </Button>
                            </div>
                    </div>
                    <TabsBar tabs={navigationTabs} />
                    {/* Table Container */}
                    <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                        <Table headers={headers} data={tableData} />
                    </div>
                    <Pagination links={usersFromBackend?.links || []} />
                </div>
                <Copyright />
            </main>
        </div>
    );
}
