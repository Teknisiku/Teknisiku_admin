import React from 'react';

const Modal = ({ isOpen, onClose, title, children, footer }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay Gelap */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Konten Modal */}
      <div className="relative w-full max-w-md overflow-hidden rounded-xl bg-[#0f172a] border border-slate-800 shadow-2xl">
        {/* Header & Tombol Tutup */}
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body (Data dari halaman individual) */}
        <div className="p-6 text-slate-300">
          {children}
        </div>

        {/* Footer (Action Buttons) */}
        {footer && (
          <div className="flex justify-end gap-3 border-t border-slate-800 bg-[#1e293b]/50 p-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
