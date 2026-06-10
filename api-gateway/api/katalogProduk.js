const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Upload middleware
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

// ======================================
// GET semua katalog produk
// ======================================
router.get("/", async (req, res) => {

    const { data, error } = await supabase
        .from("katalog_produk")
        .select("*");

    if (error) {
        return res.status(400).json({
            error: error.message
        });
    }

    res.json(data || []);
});


// POST:
router.post("/", upload.array("gambar", 5), async (req, res) => {
    try {
        // 1. Insert data produk ke tabel katalog_produk
        const { data: produk, error: errProduk } = await supabase
            .from("katalog_produk")
            .insert([{ ...dataProduk }])
            .select(); // Dapatkan ID produk yang baru dibuat

        if (errProduk) throw errProduk;
        const produkId = produk[0].id; // Ambil ID produk

        // 2. Jika ada gambar, upload dan simpan ke tabel katalog_produk_gambar
        if (req.files) {
            for (const file of req.files) {
                // Upload ke storage (sesuaikan path)
                const fileName = `gambar/${Date.now()}-${file.originalname}`;
                await supabase.storage.from("teknisiku_storage").upload(fileName, file.buffer);
                
                // Ambil URL publik
                const { data: { publicUrl } } = supabase.storage.from("teknisiku_storage").getPublicUrl(fileName);
                
                // Insert ke tabel katalog_produk_gambar
                await supabase.from("katalog_produk_gambar").insert({
                    id_katalog_produk: produkId,
                    url_gambar: publicUrl
                });
            }
        }
        res.status(201).json({ message: "Produk & gambar berhasil disimpan!" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});


// // ======================================
// // POST katalog produk
// // ======================================
// router.post(
//     "/",
//     upload.single("gambar"),
//     async (req, res) => {

//         try {

//             const {
//                 id_cabang,
//                 nama_produk,
//                 deskripsi,
//                 estimasi_harga,
//                 stok,
//                 status_produk,
//                 garansi
//             } = req.body;

//             let gambar = null;

//             // Upload gambar
//             if (req.file) {

//                 const fileName =
//                     `gambar/katalog_produk_gambar/${Date.now()}-${req.file.originalname}`;

//                 const { error: uploadError } = await supabase
//                     .storage
//                     .from("teknisiku_storage")
//                     .upload(fileName, req.file.buffer, {
//                         contentType: req.file.mimetype
//                     });

//                 if (uploadError) {
//                     throw uploadError;
//                 }

//                 const {
//                     data: publicUrlData
//                 } = supabase
//                     .storage
//                     .from("teknisiku_storage")
//                     .getPublicUrl(fileName);

//                 gambar = publicUrlData.publicUrl;
//             }

//             // Simpan database
//             const { data, error } = await supabase
//                 .from("katalog_produk")
//                 .insert([
//                     {
//                         id_cabang,
//                         nama_produk,
//                         deskripsi,
//                         estimasi_harga,
//                         stok,
//                         status_produk,
//                         gambar,
//                         garansi
//                     }
//                 ])
//                 .select();

//             if (error) {
//                 throw error;
//             }

//             res.status(201).json(data[0]);

//         } catch (err) {

//             res.status(400).json({
//                 error: err.message
//             });

//         }
//     }
// );



// ======================================
// PATCH katalog produk
// ======================================
router.patch(
    "/:id",
    upload.single("gambar"),
    async (req, res) => {

        try {

            const { id } = req.params;

            let updates = req.body;

            delete updates.id_katalog_produk;
            delete updates.created_at;
            delete updates.updated_at;

            // Upload gambar baru
            if (req.file) {

                const fileName =
                    `gambar/katalog_produk_gambar/${Date.now()}-${req.file.originalname}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("teknisiku_storage")
                    .upload(fileName, req.file.buffer, {
                        contentType: req.file.mimetype
                    });

                if (uploadError) {
                    throw uploadError;
                }

                const {
                    data: publicUrlData
                } = supabase
                    .storage
                    .from("teknisiku_storage")
                    .getPublicUrl(fileName);

                updates.gambar = publicUrlData.publicUrl;
            }

            const { data, error } = await supabase
                .from("katalog_produk")
                .update(updates)
                .eq("id_katalog_produk", id)
                .select();

            if (error) {
                return res.status(400).json({
                    error: error.message
                });
            }

            if (!data || data.length === 0) {
                return res.status(404).json({
                    message: "Katalog produk tidak ditemukan"
                });
            }

            res.json(data[0]);

        } catch (err) {

            res.status(500).json({
                error: err.message
            });

        }
    }
);



// ======================================
// DELETE katalog produk
// ======================================
router.delete("/:id", async (req, res) => {

    const { id } = req.params;

    const { error } = await supabase
        .from("katalog_produk")
        .delete()
        .eq("id_katalog_produk", id);

    if (error) {
        return res.status(400).json({
            error: error.message
        });
    }

    res.json({
        message: "Katalog produk berhasil dihapus"
    });
});

module.exports = router;