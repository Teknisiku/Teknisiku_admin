import React from 'react';
import { Link } from '@inertiajs/react';

const Pagination = ({ links }) => {
    // KODE ASLI: Jika data sedikit (links cuma 3 atau kurang), pagination disembunyikan otomatis
    if (!links || links.length <= 3) return null;

    // Mengambil elemen pertama (Sebelumnya) dan elemen terakhir (Selanjutnya)
    const previousLink = links[0];
    const nextLink = links[links.length - 1];
    
    // Mengambil hanya angka halaman saja (elemen di antara Sebelumnya dan Selanjutnya)
    const pageLinks = links.slice(1, -1);

    // Helper untuk membersihkan teks label dari Laravel
    const cleanLabel = (label) => {
        if (label.includes('Previous')) return 'Sebelumnya';
        if (label.includes('Next')) return 'Selanjutnya';
        return label;
    };

    // Fungsi pembantu untuk menghasilkan style tombol dinamis
    const getButtonStyle = (link) => {
        let baseStyle = "relative inline-flex items-center px-4 py-2 text-xs font-bold rounded-xl border transition-all duration-200 ";
        
        if (link.active) {
            baseStyle += "z-10 bg-[#ee7711] border-[#ee7711] text-white shadow-lg shadow-orange-600/20";
        } else if (!link.url) {
            baseStyle += "border-slate-800/50 bg-slate-900/20 text-slate-600 cursor-not-allowed";
        } else {
            baseStyle += "border-slate-800 bg-slate-900/50 text-slate-400 hover:bg-slate-800 hover:text-white";
        }
        return baseStyle;
    };

    return (
        <div className="flex items-center justify-between border-t border-slate-800 bg-[#031225] p-4 rounded-b-2xl shadow-xl w-full">
            
            {/* 1. Pojok Kiri: Tombol Sebelumnya */}
            <div>
                {previousLink.url ? (
                    <Link
                        href={previousLink.url}
                        dangerouslySetInnerHTML={{ __html: cleanLabel(previousLink.label) }}
                        className={getButtonStyle(previousLink)}
                    />
                ) : (
                    <span
                        dangerouslySetInnerHTML={{ __html: cleanLabel(previousLink.label) }}
                        className={getButtonStyle(previousLink)}
                    />
                )}
            </div>

            {/* 2. Posisi Tengah: Khusus Angka Halaman */}
            <div className="hidden sm:flex items-center justify-center">
                <nav className="isolate inline-flex gap-1.5" aria-label="Pagination">
                    {pageLinks.map((link, index) => 
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                dangerouslySetInnerHTML={{ __html: cleanLabel(link.label) }}
                                className={getButtonStyle(link)}
                            />
                        ) : (
                            <span
                                key={index}
                                dangerouslySetInnerHTML={{ __html: cleanLabel(link.label) }}
                                className={getButtonStyle(link)}
                            />
                        )
                    )}
                </nav>
            </div>

            {/* 3. Pojok Kanan: Tombol Selanjutnya */}
            <div>
                {nextLink.url ? (
                    <Link
                        href={nextLink.url}
                        dangerouslySetInnerHTML={{ __html: cleanLabel(nextLink.label) }}
                        className={getButtonStyle(nextLink)}
                    />
                ) : (
                    <span
                        dangerouslySetInnerHTML={{ __html: cleanLabel(nextLink.label) }}
                        className={getButtonStyle(nextLink)}
                    />
                )}
            </div>

        </div>
    );
};

export default Pagination;