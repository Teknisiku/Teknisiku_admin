const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// Middleware cek admin
const isAdmin = async (req, res, next) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Token tidak valid",
            });
        }

        const { data: pengguna, error } = await supabase
            .from("pengguna")
            .select("role")
            .eq("id_user", req.user.id)
            .single();

        if (error || !pengguna) {
            return res.status(403).json({
                message: "User tidak ditemukan di sistem",
            });
        }

        if (pengguna.role === "admin") {
            next();
        } else {
            res.status(403).json({
                message: "Akses ditolak! Khusus Admin.",
                role_anda: pengguna.role,
            });
        }
    } catch (err) {
        res.status(500).json({
            message: "Internal Server Error pada pengecekan role",
        });
    }
};

// [GET] Semua katalog jasa
router.get("/", async (req, res) => {
    const { data, error } = await supabase
        .from("katalog_jasa")
        .select("*");

    if (error) {
        return res.status(400).json({
            error: error.message,
        });
    }

    res.json(data || []);
});

// [POST] Tambah katalog jasa
router.post("/", isAdmin, async (req, res) => {
    try {
        const {
            id_cabang,
            nama_layanan,
            estimasi_harga,
            deskripsi,
            status_jasa,
            gambar,
            garansi,
        } = req.body;

        const { data, error } = await supabase
            .from("katalog_jasa")
            .insert([
                {
                    id_cabang,
                    nama_layanan,
                    estimasi_harga,
                    deskripsi,
                    status_jasa,
                    gambar,
                    garansi,
                },
            ])
            .select();

        if (error) throw error;

        res.status(201).json(data[0]);
    } catch (err) {
        res.status(400).json({
            error: err.message,
        });
    }
});

// [PATCH] Update katalog jasa
router.patch("/:id", isAdmin, async (req, res) => {
    const { id } = req.params;

    let updates = req.body;

    delete updates.id_katalog_jasa;
    delete updates.created_at;
    delete updates.updated_at;

    try {
        const { data, error } = await supabase
            .from("katalog_jasa")
            .update(updates)
            .eq("id_katalog_jasa", id)
            .select();

        if (error) {
            return res.status(400).json({
                error: error.message,
            });
        }

        if (!data || data.length === 0) {
            return res.status(404).json({
                message: "Katalog jasa tidak ditemukan",
            });
        }

        res.json(data[0]);
    } catch (err) {
        res.status(500).json({
            error: "Internal Server Error",
        });
    }
});

// [DELETE] Hapus katalog jasa
router.delete("/:id", isAdmin, async (req, res) => {
    const { id } = req.params;

    const { error } = await supabase
        .from("katalog_jasa")
        .delete()
        .eq("id_katalog_jasa", id);

    if (error) {
        return res.status(400).json({
            error: error.message,
        });
    }

    res.json({
        message: "Katalog jasa berhasil dihapus",
    });
});

module.exports = router;