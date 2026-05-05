<h1>Daftar selamat datang {{ $users[0]['nama'] ?? 'Admin' }}</h1>
<table border="1">
    <form action="{{ route('logout') }}" method="POST">
    @csrf
    <button type="submit">Logout</button>
</form>
    <thead>
        <tr>
            <th>Nama</th>
            <th>Status Verifikasi</th>
            <th>Update Terakhir</th>
        </tr>
    </thead>
    <tbody>
        @foreach($users as $user)
        <tr>
            <td>{{ $user['nama'] ?? 'Tanpa Nama' }}</td>
            <td>{{ $user['is_verified'] ? '✅ Terverifikasi' : '❌ Belum' }}</td>
            <td>{{ date('d M Y', strtotime($user['updated_at'])) }}</td>
        </tr>
        @endforeach
    </tbody>
</table>
