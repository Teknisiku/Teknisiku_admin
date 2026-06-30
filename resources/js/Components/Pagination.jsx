import React from 'react';
import { Link } from '@inertiajs/react';

const Pagination = ({ links, onPageChange, totalItems, from, to }) => {
    // Tetap sembunyikan jika benar-benar tidak ada data
    if (!links || links.length === 0 || totalItems === 0) return null;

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
        } else if (!link.url && !onPageChange) {
            baseStyle += "border-slate-800/50 bg-slate-900/20 text-slate-600 cursor-not-allowed";
        } else if (onPageChange && link.page === undefined) {
             baseStyle += "border-slate-800/50 bg-slate-900/20 text-slate-600 cursor-not-allowed";
        } else {
            baseStyle += "border-slate-800 bg-slate-900/50 text-slate-400 hover:bg-slate-800 hover:text-white";
        }
        return baseStyle;
    };

    const handleClick = (e, link) => {
        if (onPageChange && link.page !== undefined) {
            e.preventDefault();
            onPageChange(link.page);
        }
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-800 bg-[#031225] p-4 rounded-2xl shadow-xl w-full gap-4 mt-6">

            {/* INFO DATA (Sisi Kiri) */}
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                {totalItems > 0 ? (
                    <>
                        Menampilkan <span className="text-white">{from}</span> - <span className="text-white">{to}</span> dari <span className="text-white">{totalItems}</span> Data
                    </>
                ) : (
                    "Tidak ada data"
                )}
            </div>

            <div className="flex items-center gap-4">
                {/* 1. Tombol Sebelumnya */}
                <div>
                    {previousLink.url || (onPageChange && previousLink.page) ? (
                        onPageChange ? (
                            <button
                                onClick={(e) => handleClick(e, previousLink)}
                                disabled={!previousLink.page}
                                dangerouslySetInnerHTML={{ __html: cleanLabel(previousLink.label) }}
                                className={getButtonStyle(previousLink)}
                            />
                        ) : (
                            <Link
                                href={previousLink.url}
                                dangerouslySetInnerHTML={{ __html: cleanLabel(previousLink.label) }}
                                className={getButtonStyle(previousLink)}
                            />
                        )
                    ) : (
                        <span
                            dangerouslySetInnerHTML={{ __html: cleanLabel(previousLink.label) }}
                            className={getButtonStyle(previousLink)}
                        />
                    )}
                </div>

                {/* 2. Angka Halaman */}
                <div className="hidden md:flex items-center justify-center">
                    <nav className="isolate inline-flex gap-1.5" aria-label="Pagination">
                        {pageLinks.map((link, index) => {
                            const isLinkActive = link.url || onPageChange;
                            return isLinkActive ? (
                                onPageChange ? (
                                    <button
                                        key={index}
                                        onClick={(e) => handleClick(e, link)}
                                        dangerouslySetInnerHTML={{ __html: cleanLabel(link.label) }}
                                        className={getButtonStyle(link)}
                                    />
                                ) : (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        dangerouslySetInnerHTML={{ __html: cleanLabel(link.label) }}
                                        className={getButtonStyle(link)}
                                    />
                                )
                            ) : (
                                <span
                                    key={index}
                                    dangerouslySetInnerHTML={{ __html: cleanLabel(link.label) }}
                                    className={getButtonStyle(link)}
                                />
                            )
                        })}
                    </nav>
                </div>

                {/* 3. Tombol Selanjutnya */}
                <div>
                    {nextLink.url || (onPageChange && nextLink.page) ? (
                        onPageChange ? (
                            <button
                                onClick={(e) => handleClick(e, nextLink)}
                                disabled={!nextLink.page}
                                dangerouslySetInnerHTML={{ __html: cleanLabel(nextLink.label) }}
                                className={getButtonStyle(nextLink)}
                            />
                        ) : (
                            <Link
                                href={nextLink.url}
                                dangerouslySetInnerHTML={{ __html: cleanLabel(nextLink.label) }}
                                className={getButtonStyle(nextLink)}
                            />
                        )
                    ) : (
                        <span
                            dangerouslySetInnerHTML={{ __html: cleanLabel(nextLink.label) }}
                            className={getButtonStyle(nextLink)}
                        />
                    )}
                </div>
            </div>

        </div>
    );
};

export default Pagination;
