import { useForm, Head } from "@inertiajs/react";
import { useId, useState } from "react";

export default function LoginAdmin() {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/login"); // Ini akan memanggil AuthController@login
    };

    return (
        <main className="min-h-screen w-full flex bg-white font-sans">
            <Head title="Admin Login - TeknisiKu" />

            {/* Sisi Kiri: Branding (Desain yang kamu mau) */}
            <section className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#031225] to-[#1e293b] items-center justify-center p-12">
                <div className="text-center max-w-sm">
                    <div className="w-32 h-32 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/20">
                        <span className="text-white text-5xl font-black">T</span>
                    </div>
                    <h1 className="text-white text-4xl font-bold mb-4">TeknisiKu</h1>
                    <p className="text-gray-400 leading-relaxed">Verifikasi, pantau, dan kelola semua toko service komputer dalam satu sistem.</p>
                </div>
            </section>

            {/* Sisi Kanan: Form */}
            <section className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
                <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
                    <h2 className="text-3xl font-black text-[#031225] mb-2 text-center">Admin Login</h2>
                    <p className="text-gray-500 text-center mb-10 text-sm">Masuk ke dashboard admin TeknisiKu</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Email / Username</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={e => setData('email', e.target.value)}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-200'} focus:ring-2 focus:ring-orange-500 outline-none transition-all`}
                                placeholder="admin@teknisiku.com"
                            />
                            {errors.email && <p className="text-red-500 text-xs mt-1 font-medium">{errors.email}</p>}
                        </div>

                        <div className="relative">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={data.password}
                                onChange={e => setData('password', e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none transition-all"
                                placeholder="••••••••"
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-11 text-gray-400 text-xs font-bold uppercase tracking-widest">
                                {showPassword ? 'Sembunyi' : 'Lihat'}
                            </button>
                        </div>

                        <button
                            disabled={processing}
                            className="w-full py-4 bg-[#ee7711] hover:bg-[#d66a0f] text-white rounded-xl font-bold shadow-lg shadow-orange-600/20 transition-all transform active:scale-[0.98] flex items-center justify-center"
                        >
                            {processing ? (
                                <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : "Masuk Sekarang"}
                        </button>
                    </form>
                </div>
            </section>
        </main>
    );
}
