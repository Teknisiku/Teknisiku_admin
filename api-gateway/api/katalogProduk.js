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

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
});

// ======================================
// GET semua katalog produk + sub_gambar
// FIX:
// - filter id_cabang via query param, supaya teknisi hanya
//   melihat produk milik cabangnya.
// - filter status_produk via query param. Untuk kebutuhan
//   "pilih item transaksi" di app teknisi, kirim
//   ?id_cabang=...&status_produk=aktif dari Flutter.
//   Jika tidak dikirim, default tetap semua data (untuk admin).
// ======================================
router.get("/", async (req, res) => {
    const { id_cabang, status_produk, page, limit } = req.query;
    const isPaginated = !!page;

    let query = supabase
        .from("katalog_produk")
        .select(`
            *,
            katalog_produk_gambar (
                id,
                url_gambar
            )
        `, { count: "exact" });

    if (id_cabang) {
        query = query.eq("id_cabang", id_cabang);
    }

    if (status_produk) {
        query = query.eq("status_produk", status_produk);
    }

    if (isPaginated) {
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit || 10, 10);
        const from = (pageNum - 1) * limitNum;
        const to = from + limitNum - 1;
        query = query.range(from, to);
    }

    query = query.order("created_at", { ascending: false });

    const { data, count, error } = await query;

    if (error) {
        return res.status(400).json({ error: error.message });
    }

    const hasilResponse = (data || []).map(produk => {
        const subGambar = produk.katalog_produk_gambar
            ? produk.katalog_produk_gambar.map(g => g.url_gambar)
            : [];

        const produkSelesai = { ...produk, sub_gambar: subGambar };
        delete produkSelesai.katalog_produk_gambar;
        return produkSelesai;
    });

    if (isPaginated) {
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit || 10, 10);
        const totalPages = Math.ceil(count / limitNum);

        res.json({
            data: hasilResponse,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total_items: count,
                total_pages: totalPages,
                has_next_page: pageNum < totalPages
            }
        });
    } else {
        res.json(hasilResponse);
    }
});

// ======================================
// POST tambah katalog produk baru
// ======================================
router.post(
    "/",
    upload.array("gambar", 5),
    async (req, res) => {
        try {
            const {
                id_cabang,
                nama_produk,
                deskripsi,
                estimasi_harga,
                stok,
                status_produk,
                garansi,
                spesifikasi
            } = req.body;

            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    error: "Minimal harus mengunggah 1 gambar produk."
                });
            }

            const semuaUrlGambar = [];

            // Upload semua gambar ke storage
            for (const file of req.files) {
                const fileName = `gambar/katalog_produk_gambar/${Date.now()}-${Math.random().toString(36).substring(7)}-${file.originalname}`;

                const { error: uploadError } = await supabase
                    .storage
                    .from("teknisiku_storage")
                    .upload(fileName, file.buffer, {
                        contentType: file.mimetype
                    });

                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabase
                    .storage
                    .from("teknisiku_storage")
                    .getPublicUrl(fileName);

                semuaUrlGambar.push(publicUrlData.publicUrl);
            }

            const gambarUrlUtama = semuaUrlGambar[0];

            // Insert ke tabel utama
            const { data: produkData, error: produkError } = await supabase
                .from("katalog_produk")
                .insert([{
                    id_cabang,
                    nama_produk,
                    deskripsi,
                    estimasi_harga: parseFloat(estimasi_harga),
                    stok: parseInt(stok, 10),
                    status_produk,
                    gambar: gambarUrlUtama,
                    garansi,
                    spesifikasi: spesifikasi || null
                }])
                .select();

            if (produkError) throw produkError;

            const produkBaru = produkData[0];
            const idKatalogBaru = produkBaru.id_katalog_produk;

            // Insert semua gambar ke tabel relasi
            const dataGambarInsert = semuaUrlGambar.map(url => ({
                id_katalog_produk: idKatalogBaru,
                url_gambar: url
            }));

            const { error: gambarTableError } = await supabase
                .from("katalog_produk_gambar")
                .insert(dataGambarInsert);

            if (gambarTableError) throw gambarTableError;

            res.status(201).json({
                ...produkBaru,
                sub_gambar: semuaUrlGambar
            });

        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    }
);

// ======================================
// PATCH update katalog produk
// FIX: gambar lama yang dipertahankan + gambar baru digabung
// ======================================
router.patch(
    "/:id",
    upload.array("gambar", 5),
    async (req, res) => {
        try {
            const { id } = req.params;
            let updates = { ...req.body };

            // Bersihkan field yang tidak perlu masuk ke update
            delete updates._method;
            delete updates.id_katalog_produk;
            delete updates.created_at;
            delete updates.updated_at;

            // ── FIX: Parse gambar_lama_tetap sebelum dihapus ──────
            let gambarLamaTetap = [];
            if (updates.gambar_lama_tetap) {
                try {
                    gambarLamaTetap = JSON.parse(updates.gambar_lama_tetap);
                    if (!Array.isArray(gambarLamaTetap)) {
                        gambarLamaTetap = [];
                    }
                } catch (_) {
                    gambarLamaTetap = [];
                }
            }
            delete updates.gambar_lama_tetap;

            // Konversi tipe data
            if (updates.estimasi_harga !== undefined) {
                updates.estimasi_harga = parseFloat(updates.estimasi_harga);
            }
            if (updates.stok !== undefined) {
                updates.stok = parseInt(updates.stok, 10);
            }
            if (updates.spesifikasi !== undefined) {
                updates.spesifikasi = updates.spesifikasi || null;
            }

            // Upload gambar baru jika ada
            let semuaUrlGambarBaru = [];
            if (req.files && req.files.length > 0) {
                for (const file of req.files) {
                    const fileName = `gambar/katalog_produk_gambar/${Date.now()}-${Math.random().toString(36).substring(7)}-${file.originalname}`;

                    const { error: uploadError } = await supabase
                        .storage
                        .from("teknisiku_storage")
                        .upload(fileName, file.buffer, {
                            contentType: file.mimetype
                        });

                    if (uploadError) throw uploadError;

                    const { data: publicUrlData } = supabase
                        .storage
                        .from("teknisiku_storage")
                        .getPublicUrl(fileName);

                    semuaUrlGambarBaru.push(publicUrlData.publicUrl);
                }
            }

            // ── FIX UTAMA: Gabung gambar lama + gambar baru ───────
            const semuaGambarFinal = [...gambarLamaTetap, ...semuaUrlGambarBaru];

            if (semuaGambarFinal.length === 0) {
                return res.status(400).json({
                    error: "Minimal harus ada 1 gambar produk."
                });
            }

            // Gambar utama = index pertama dari gabungan
            updates.gambar = semuaGambarFinal[0];

            // Ambil semua gambar yang saat ini ada di DB
            const { data: gambarEksis } = await supabase
                .from("katalog_produk_gambar")
                .select("id, url_gambar")
                .eq("id_katalog_produk", id);

            const urlGambarEksis = (gambarEksis || []).map(g => g.url_gambar);

            // Cari URL gambar yang perlu DIHAPUS dari DB
            const urlUntukDihapus = urlGambarEksis.filter(
                url => !gambarLamaTetap.includes(url)
            );

            // Hapus gambar yang tidak dipertahankan dari tabel relasi
            if (urlUntukDihapus.length > 0) {
                const { error: deleteError } = await supabase
                    .from("katalog_produk_gambar")
                    .delete()
                    .eq("id_katalog_produk", id)
                    .in("url_gambar", urlUntukDihapus);

                if (deleteError) throw deleteError;

                // Hapus juga file fisiknya dari storage
                for (const url of urlUntukDihapus) {
                    try {
                        const urlParts = url.split("/public/teknisiku_storage/");
                        if (urlParts.length > 1) {
                            await supabase.storage
                                .from("teknisiku_storage")
                                .remove([decodeURIComponent(urlParts[1])]);
                        }
                    } catch (storageErr) {
                        console.error("Gagal hapus file storage:", storageErr.message);
                    }
                }
            }

            // Insert gambar baru ke tabel relasi
            if (semuaUrlGambarBaru.length > 0) {
                const dataGambarBaruInsert = semuaUrlGambarBaru.map(url => ({
                    id_katalog_produk: id,
                    url_gambar: url
                }));

                const { error: insertError } = await supabase
                    .from("katalog_produk_gambar")
                    .insert(dataGambarBaruInsert);

                if (insertError) throw insertError;
            }

            updates.updated_at = new Date().toISOString();

            // Update data teks produk di tabel utama
            const { data, error } = await supabase
                .from("katalog_produk")
                .update(updates)
                .eq("id_katalog_produk", id)
                .select();

            if (error) {
                return res.status(400).json({ error: error.message });
            }

            if (!data || data.length === 0) {
                return res.status(404).json({
                    message: "Katalog produk tidak ditemukan"
                });
            }

            // Return response lengkap dengan semua gambar final
            res.json({
                ...data[0],
                sub_gambar: semuaGambarFinal
            });

        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
);

// ======================================
// DELETE katalog produk
// ======================================
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    try {
        // Hapus gambar dari storage terlebih dahulu
        const { data: gambarList } = await supabase
            .from("katalog_produk_gambar")
            .select("url_gambar")
            .eq("id_katalog_produk", id);

        if (gambarList && gambarList.length > 0) {
            for (const gambar of gambarList) {
                try {
                    const urlParts = gambar.url_gambar.split("/public/teknisiku_storage/");
                    if (urlParts.length > 1) {
                        await supabase.storage
                            .from("teknisiku_storage")
                            .remove([decodeURIComponent(urlParts[1])]);
                    }
                } catch (storageErr) {
                    console.error("Gagal hapus storage:", storageErr.message);
                }
            }
        }

        // Hapus tabel relasi gambar
        const { error: errorGambar } = await supabase
            .from("katalog_produk_gambar")
            .delete()
            .eq("id_katalog_produk", id);

        if (errorGambar) throw errorGambar;

        // Hapus tabel utama
        const { error: errorProduk } = await supabase
            .from("katalog_produk")
            .delete()
            .eq("id_katalog_produk", id);

        if (errorProduk) throw errorProduk;

        res.json({
            message: "Katalog produk beserta seluruh gambarnya berhasil dihapus"
        });

    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;