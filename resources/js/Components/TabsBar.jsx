import React from 'react';
import { Link } from '@inertiajs/react';

const TabsBar = ({ tabs }) => {
    // Variable tabs yang diterima berisi: label, count, href, isActive

    return (
        <div className="flex items-center mb-6">
            {tabs.map((tab, index) => (
                <Link
                    key={index}
                    href={tab.href}
                    className={`relative flex items-center pb-4 px-6 text-sm font-medium transition-all duration-200 group ${
                        tab.isActive
                        ? 'text-[#ee7711]' // Kamu bisa ganti ke text-[#ee7711] jika ingin orange
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    {/* Label Utama */}
                    <span>{tab.label}</span>

                    {/* Badge Jumlah Data (Default 5 jika data belum ada) */}
                    <span className={`ml-2 py-0.5 px-2 rounded-full text-[10px] font-bold ${
                        tab.isActive
                        ? 'bg-blue-100 text-[#ee7711]'
                        : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                    }`}>
                        {tab.count ?? 5}
                    </span>

                    {/* Garis Bawah (Indicator) */}
                    {tab.isActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ee7711] rounded-full" />
                    )}
                </Link>
            ))}
        </div>
    );
};

export default TabsBar;
