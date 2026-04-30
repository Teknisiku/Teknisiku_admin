<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Document</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#0B1120] flex items-center justify-center h-screen font-sans">
    <div class="bg-[#111827] p-8 rounded-xl shadow-2xl border border-slate-700 w-full max-w-md">
        <div class="text-center mb-8">
            <h1 class="text-3xl font-bold text-orange-500">TeknisiKu</h1>
            <p class="text-slate-400 mt-2">Admin Dashboard Access</p>
        </div>

        <form action="/login" method="POST" class="space-y-6">
            @csrf
            <div>
                <label class="block text-sm font-medium text-slate-300">Email Address</label>
                <input type="email" name="email" required
                    class="w-full mt-1 px-4 py-3 bg-[#1F2937] border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-orange-500 focus:outline-none transition">
            </div>

            <div>
                <label class="block text-sm font-medium text-slate-300">Password</label>
                <input type="password" name="password" required
                    class="w-full mt-1 px-4 py-3 bg-[#1F2937] border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-orange-500 focus:outline-none transition">
            </div>

            <button type="submit"
                class="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-lg shadow-lg transform hover:scale-[1.02] transition duration-200">
                Sign In
            </button>
        </form>

        @if($errors->any())
            <p class="text-red-500 text-sm mt-4 text-center">{{ $errors->first() }}</p>
        @endif
    </div>
</body>
</html>
