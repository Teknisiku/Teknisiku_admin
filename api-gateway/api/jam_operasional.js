const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

// Inisialisasi Supabase
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const getAuthUser = async (req) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return { error: "Unauthenticated" };

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser(token);
    if (error || !user) return { error: "Token Invalid" };
    return { user };
};

// 1. [GET] List Semua Jam Operasional
router.get("/", async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { data, error } = await supabaseAdmin
            .from("jam_operasional")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. [POST] Tambah Jam Operasional Baru
router.post("/", async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const {
            id_cabang,
            hari,
            jam_buka,
            jam_tutup,
            is_libur,
        } = req.body;

        const { data, error } = await supabaseAdmin
            .from("jam_operasional")
            .insert([
                {
                    id_cabang,
                    hari,
                    jam_buka,
                    jam_tutup,
                    is_libur,
                },
            ])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({
            message: "Jam operasional berhasil ditambahkan",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. [PUT] Update Data Jam Operasional
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const allowedFields = [
            "id_cabang",
            "hari",
            "jam_buka",
            "jam_tutup",
            "is_libur",
        ];

        const updateData = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        const { data, error } = await supabaseAdmin
            .from("jam_operasional")
            .update(updateData)
            .eq("id_jam", id) // Menggunakan id_jam sebagai Primary Key
            .select()
            .single();

        if (error) throw error;
        res.status(200).json({
            message: "Data jam operasional berhasil diperbarui",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. [DELETE] Hapus Jam Operasional
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { error } = await supabaseAdmin
            .from("jam_operasional")
            .delete()
            .eq("id_jam", id); // Menggunakan id_jam sebagai Primary Key

        if (error) throw error;
        res.status(200).json({ message: "Jam operasional berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;