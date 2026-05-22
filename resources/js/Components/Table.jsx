import React from "react";

const Table = ({ headers, data }) => {
    // Default Headers jika tidak diisi
    const defaultHeaders = ["Nama", "Role", "Status", "Aksi"];

    // Default Data jika tidak diisi (Placeholder sesuai gambar kamu)
    const defaultData = [
        {
            nama: "RikoGembel",
            email: "riko@teknisiku.id",
            role: "Admin",
            verified: true,
            initial: "R",
            isCurrentUser: false,
        },
        {
            nama: "Sendy Si tupai",
            email: "sendy@teknisiku.id",
            role: "Admin",
            verified: true,
            initial: "S",
            isCurrentUser: false,
        },
    ];

    const displayHeaders = headers || defaultHeaders;
    const displayData = data || defaultData;

    return (
        <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-slate-800/30">
                        {displayHeaders.map((header, index) => (
                            <th
                                key={index}
                                className={`p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 ${
                                    header === "Aksi" ? "text-center" : ""
                                }`}
                            >
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {displayData.map((row, index) => (
                        <tr
                            key={index}
                            className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors"
                        >
                            {/* Kolom Nama & Email */}
                            <td className="p-4 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white font-bold">
                                    {row.initial || row.nama.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-white font-bold text-sm">
                                        {row.nama}
                                    </p>
                                    <p className="text-slate-500 text-[11px]">
                                        {row.email}
                                    </p>
                                </div>
                            </td>

                            {/* Kolom Role */}
                            <td className="p-4">
                                <span
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                        row.role?.toLowerCase() === "admin"
                                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                            : row.role?.toLowerCase() === "teknisi"
                                            ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                                            : row.role?.toLowerCase() === "owner"
                                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                            : "bg-green-500/10 text-green-400 border border-green-500/20"
                                    }`}
                                >
                                    {row.role}
                                </span>
                            </td>

                            {/* Kolom Verifikasi */}
                            <td className="p-4">
                                <div
                                    className={`flex items-center gap-1.5 ${row.verified ? "text-green-500" : "text-yellow-500"}`}
                                >
                                    <div
                                        className={`w-1.5 h-1.5 rounded-full ${row.verified ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-yellow-500"}`}
                                    ></div>
                                    <span className="text-[11px] font-bold uppercase">
                                        {row.verified ? "Verified" : "Pending"}
                                    </span>
                                </div>
                            </td>

                            {/* Kolom Aksi */}
                            <td className="p-4 text-center">
                                <div className="flex justify-center gap-3">
                                    {row.isCurrentUser ? (
                                        /* Jika ini adalah akun kamu sendiri (Najwa), aksi hapus disembunyikan */
                                        <span className="text-slate-600 text-xs select-none">-</span>
                                    ) : (
                                        /* Jika ini akun admin/user lain, tombol Hapus tetap muncul aktif */
                                        <button className="text-red-500 hover:text-white text-xs font-bold transition-colors uppercase tracking-tighter">
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;