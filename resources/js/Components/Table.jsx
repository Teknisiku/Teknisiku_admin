import React from "react";
import DataNotFound from "./DataNotFound";

const Table = ({ headers, data, renderRow }) => {
    // Jika data kosong, tampilkan pesan kosong agar tidak error
    if (!data || data.length === 0) {
        return <DataNotFound />;
    }

    return (
        <div className="bg-[#031225] border border-slate-800 rounded-2xl overflow-x-auto shadow-xl">
            <table className="w-full text-left border-collapse min-w-[800px] table-fixed">
                <thead>
                    <tr className="bg-slate-800/40">
                        {headers.map((header, index) => {
                            const isObject =
                                typeof header === "object" && header !== null;
                            const label = isObject ? header.name : header;
                            const align = isObject
                                ? header.align || "left"
                                : "left";
                            const width = isObject
                                ? header.width || "auto"
                                : "auto";

                            return (
                                <th
                                    key={index}
                                    style={{ width: width }}
                                    className={`p-4 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800 text-${align}`}
                                >
                                    {label}
                                </th>
                            );
                        })}
                    </tr>
                </thead>
                <tbody>
                    {data.map((item, index) => (
                        <tr
                            key={index}
                            className={`border-b border-slate-800/50 hover:bg-slate-800/40 transition-colors ${
                                index % 2 === 0
                                    ? "bg-transparent"
                                    : "bg-slate-800/10"
                            }`}
                        >
                            {/* Kita serahkan tugas merender <td> kepada parent melalui renderRow */}
                            {renderRow(item, index)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
