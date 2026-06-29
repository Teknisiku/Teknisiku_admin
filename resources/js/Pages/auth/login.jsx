import { useForm, Head } from "@inertiajs/react";
import { useState } from "react";
import { Eye, EyeOff, Wrench } from "lucide-react";

export default function LoginAdmin() {
    const { data, setData, post, processing, errors } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/login"); 
    };

    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-[#020b17] font-sans relative overflow-hidden selection:bg-[#ee7711] selection:text-white">
            <Head title="Admin Login - TeknisiKu" />

            {/* Background Glow Effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#ee7711]/10 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

            <section className="w-full max-w-md p-8 relative z-10">
                
                {/* Logo & Header */}
                <div className="text-center mb-10">
                    <div className="w-20 h-20 bg-[#ee7711] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(238,119,17,0.3)] border border-white/10 overflow-hidden">
                        <img 
                            src="/vendor/scribe/images/logo2.png" 
                            alt="Logo" 
                            className="w-full h-full object-contain p-3" 
                        />
                    </div>
                    <h1 className="text-3xl font-black text-white uppercase italic tracking-tight mb-2">
                        Teknisi<span className="text-[#ee7711]">Ku</span>
                    </h1>
                    <p className="text-slate-400 text-sm font-medium">
                        Admin Dashboard Access
                    </p>
                </div>

                {/* Form Card (Glassmorphism) */}
                <div className="bg-[#031225]/60 backdrop-blur-xl p-8 rounded-3xl border border-white/10 shadow-2xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        <div>
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={e => setData('email', e.target.value)}
                                className={`w-full px-5 py-3.5 bg-[#020b17]/80 text-white rounded-xl border ${errors.email ? 'border-red-500/50 focus:border-red-500' : 'border-white/10 focus:border-[#ee7711]/50'} focus:ring-0 outline-none transition-all placeholder:text-slate-600`}
                                placeholder="admin@teknisiku.com"
                            />
                            {errors.email && <p className="text-red-400 text-xs mt-2 font-medium">{errors.email}</p>}
                        </div>

                        <div className="relative">
                            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={data.password}
                                    onChange={e => setData('password', e.target.value)}
                                    className="w-full px-5 py-3.5 bg-[#020b17]/80 text-white rounded-xl border border-white/10 focus:border-[#ee7711]/50 focus:ring-0 outline-none transition-all placeholder:text-slate-600 pr-12"
                                    placeholder="••••••••"
                                />
                                <button 
                                    type="button" 
                                    onClick={() => setShowPassword(!showPassword)} 
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            disabled={processing}
                            className="w-full py-4 mt-2 bg-gradient-to-r from-[#ee7711] to-[#d66a0f] hover:from-[#f0852b] hover:to-[#df7416] text-white rounded-xl font-black uppercase tracking-wider text-sm shadow-[0_10px_20px_rgba(238,119,17,0.2)] transition-all transform active:scale-[0.98] flex items-center justify-center border border-white/10"
                        >
                            {processing ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            ) : "Masuk"}
                        </button>
                    </form>
                </div>
            </section>
        </main>
    );
}
