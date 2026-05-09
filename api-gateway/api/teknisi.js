const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

router.post("/apply", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Ambil ID User dari token
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        const { id_cabang, deskripsi, ijazah, ktp, sertifikat } = req.body;

        // 2. Cek apakah Cabang yang dipilih valid
        const { data: cabang } = await supabaseAdmin
            .from("cabang")
            .select("id_cabang")
            .eq("id_cabang", id_cabang)
            .single();

        if (!cabang)
            return res
                .status(400)
                .json({ message: "ID Cabang tidak ditemukan" });

        // 3. Masukkan data ke tabel teknisi
        const { error: techError } = await supabaseAdmin
            .from("teknisi")
            .insert({
                id_user: user.id,
                id_cabang,
                deskripsi,
                ijazah,
                ktp,
                sertifikat,
            });

        if (techError) throw techError;

        // 4. Update Role di tabel pengguna menjadi 'teknisi'[cite: 1]
        const { error: roleError } = await supabaseAdmin
            .from("pengguna")
            .update({ role: "teknisi" }) // Pastikan 'teknisi' ada di check constraint database[cite: 1]
            .eq("id_user", user.id);

        if (roleError) throw roleError;

        res.status(201).json({
            message: "Berhasil! Kamu sekarang resmi menjadi Teknisi.",
            new_role: "teknisi",
        });
    } catch (error) {
        console.error("Apply Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] List Semua Teknisi atau Spesifik ID
// ROUTE 1: Ambil SEMUA Teknisi
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin.from("teknisi").select(`
                id_teknisi,
                deskripsi,
                ijazah,
                sertifikat,
                ktp,
                created_at,
                pengguna (
                    nama,
                    email,
                    no_telp,
                    gambar_profile
                ),
                cabang (
                    nama_cabang,
                    alamat_lengkap
                )
            `);

        if (error) throw error;

        return res.status(200).json(data || []);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// ROUTE 2: Ambil SPESIFIK Teknisi berdasarkan ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin
            .from("teknisi")
            .select(
                `
                *,
                pengguna (nama, email, no_telp, gambar_profile),
                cabang (nama_cabang, alamat_lengkap)
            `,
            )
            .eq("id_teknisi", id)
            .single();

        if (error) throw error;
        if (!data)
            return res.status(404).json({ message: "Teknisi tidak ditemukan" });

        return res.status(200).json(data);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

// [PATCH] Update Data Teknisi
router.patch("/:id", async (req, res) => {
    try {
        const { id } = req.params; // Ini adalah id_teknisi
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // Ambil data dari body, abaikan id_teknisi dan id_user jika dikirim
        const { id_cabang, deskripsi, ijazah, sertifikat, ktp } = req.body;

        // Siapkan data yang akan diupdate (hanya yang tidak null/undefined)
        const updateData = {};
        if (id_cabang) updateData.id_cabang = id_cabang;
        if (deskripsi) updateData.deskripsi = deskripsi;
        if (ijazah) updateData.ijazah = ijazah;
        if (sertifikat) updateData.sertifikat = sertifikat;
        if (ktp) updateData.ktp = ktp;

        // Eksekusi update menggunakan supabaseAdmin untuk bypass RLS
        const { data, error } = await supabaseAdmin
            .from("teknisi")
            .update(updateData)
            .eq("id_teknisi", id)
            .select()
            .single();

        if (error) throw error;
        if (!data)
            return res.status(404).json({ message: "Teknisi tidak ditemukan" });

        res.status(200).json({
            message: "Data teknisi berhasil diperbarui",
            data: data,
        });
    } catch (error) {
        console.error("Update Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [DELETE] Hapus Teknisi & Kembalikan Role ke User
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params; // Ini adalah id_teknisi
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Ambil id_user dari data teknisi tersebut sebelum dihapus
        const { data: dataTeknisi, error: findError } = await supabaseAdmin
            .from("teknisi")
            .select("id_user")
            .eq("id_teknisi", id)
            .single();

        if (findError || !dataTeknisi) {
            return res
                .status(404)
                .json({ message: "Data teknisi tidak ditemukan" });
        }

        const userId = dataTeknisi.id_user;

        // 2. Hapus data dari tabel teknisi
        const { error: deleteError } = await supabaseAdmin
            .from("teknisi")
            .delete()
            .eq("id_teknisi", id);

        if (deleteError) throw deleteError;

        // 3. Update role di tabel pengguna menjadi 'user' lagi
        const { error: roleError } = await supabaseAdmin
            .from("pengguna")
            .update({ role: "user" })
            .eq("id_user", userId);

        if (roleError) throw roleError;

        res.status(200).json({
            message:
                "Berhasil menghapus teknisi. Role pengguna telah dikembalikan menjadi 'user'.",
        });
    } catch (error) {
        console.error("Delete Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
