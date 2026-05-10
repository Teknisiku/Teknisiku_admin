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

const express = require("express");
const router = express.Router();
// Import supabaseAdmin dari setup kamu

// [GET] List Semua Laporan (untuk Admin) atau Laporan Milik User
router.get("/", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user } } = await supabase.auth.getUser(token);

        // Ambil role untuk filter
        const { data: profile } = await supabaseAdmin
            .from("pengguna")
            .select("role")
            .eq("id_user", user.id)
            .single();

        let query = supabaseAdmin
            .from("laporan")
            .select(`
                *,
                transaksi:id_transaksi (
                    status_servis,
                    id_user,
                    pengguna:id_user (nama),
                    perangkat:id_perangkat (nama, merk)
                )
            `)
            .order('waktu', { ascending: false });

        // Jika bukan admin, hanya ambil laporan dari transaksi milik user tersebut
        if (profile.role !== 'admin') {
            query = query.eq("transaksi.id_user", user.id);
        }

        const { data, error } = await query;
        if (error) throw error;

        res.status(200).json(data);
    } catch (error) {
        console.error("Fetch Laporan Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] Detail Laporan Spesifik
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabaseAdmin
            .from("laporan")
            .select(`
                *,
                transaksi (*)
            `)
            .eq("id_laporan", id)
            .single();

        if (error) throw error;
        if (!data) return res.status(404).json({ message: "Laporan tidak ditemukan" });

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
