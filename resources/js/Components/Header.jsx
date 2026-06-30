import React from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';

const Header = ({ title, subtitle, backRoute = null }) => {
    return (
        <div className="mb-8">
            <div className="flex items-start gap-4">
                {/* Tombol Back Kondisional */}
                {backRoute && (
                    <Link
                        href={backRoute}
                        className="mt-1 p-2 bg-slate-800/50 hover:bg-slate-700 rounded-xl border border-slate-700/50 transition-all group"
                    >
                        <ChevronLeft
                            size={20}
                            className="text-slate-300 group-hover:-translate-x-0.5 transition-transform"
                        />
                    </Link>
                )}

                {/* Judul dan Subjudul */}
                <div className="flex flex-col">
                    <h1 className="text-2xl font-black text-white tracking-tight leading-tight">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="text-slate-500 text-sm mt-1 font-medium italic">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Header;
