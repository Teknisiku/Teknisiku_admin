<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login - TeknisiKu</title>
    @vite('resources/css/app.css')
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body class="antialiased font-sans">
    <div class="flex min-h-screen">

        <!-- Left Section (Branding) -->
        <div class="hidden lg:flex lg:w-1/2 bg-[#0f172a] items-center justify-center p-12 text-white text-center">
            <div class="max-w-md">
                <!-- Placeholder untuk Logo -->
                <div class="mb-8 flex justify-center">
                    <div class="w-32 h-32 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20">
                         <span class="text-6xl font-bold">T</span>
                    </div>
                </div>
                <h1 class="text-4xl font-bold mb-4 tracking-tight">TeknisiKu</h1>
                <p class="text-slate-400 text-lg leading-relaxed">
                    Verifikasi, pantau, dan kelola semua toko service komputer dalam satu sistem.
                </p>
            </div>
        </div>

        <!-- Right Section (Form) -->
        <div class="w-full lg:w-1/2 flex items-center justify-center bg-slate-50 p-6">
            <div class="w-full max-w-md bg-white rounded-3xl shadow-xl p-10 border border-slate-100">
                <div class="text-center mb-10">
                    <h2 class="text-3xl font-bold text-slate-800">Admin Login</h2>
                    <p class="text-slate-500 mt-2">Masuk ke dashboard admin TeknisiKu</p>
                </div>

                <form action="/login" method="POST">
                    @csrf

                    <!-- Email / Username -->
                    <div class="mb-6">
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                        <input type="email" name="email"
                            class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="admin@teknisiku.com" required>
                    </div>

                    <!-- Password -->
                    <div class="mb-4">
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                        <input type="password" name="password"
                            class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="••••••••" required>
                    </div>

                    <!-- Remember Me & Forgot Password -->
                    <div class="flex items-center justify-between mb-8">
                        <label class="flex items-center text-sm text-slate-600">
                            <input type="checkbox" class="rounded border-gray-300 text-blue-600 shadow-sm focus:ring-blue-500 mr-2">
                            Remember me
                        </label>
                    </div>

                    <!-- Submit Button -->
                    <button type="submit"
                        class="w-full bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold py-3.5 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 shadow-lg shadow-orange-200">
                        <i class="fas fa-sign-in-alt"></i>
                        Login
                    </button>

                    <div class="mt-8 text-center">
                        <a href="#" class="text-sm font-medium text-blue-600 hover:text-blue-500">Lupa password?</a>
                    </div>
                </form>
            </div>
        </div>

    </div>
</body>
</html>
