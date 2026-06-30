const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const sharp = require("sharp");

// Inisialisasi Supabase Clients
const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Konfigurasi Multer untuk Upload Gambar
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // Limit 10MB
    },
});

/**
 * Helper: Autentikasi User
 */
const getAuthUser = async (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return { error: "Unauthenticated: No token provided" };

    const token = authHeader.split(" ")[1];
    if (!token) return { error: "Unauthenticated: Token missing" };

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser(token);

    if (error || !user) return { error: "Token Invalid atau Expired" };
    return { user };
};

// 0. [GET] List Cabang Aktif untuk Public (tanpa Auth)
router.get("/public-list", async (req, res) => {
    try {
        const { data: cabangList, error } = await supabaseAdmin
            .from("cabang")
            .select("*, toko:id_toko(nama_toko, logo_toko, deskripsi)")
            .eq("status_approval", "aktif")
            .eq("status_toko", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        if (!cabangList || cabangList.length === 0) {
            return res.status(200).json([]);
        }

        const cabangIds = cabangList.map(c => c.id_cabang);
        const { data: reviews, error: reviewError } = await supabaseAdmin
            .from("transaksi")
            .select("id_cabang, skor_review")
            .in("id_cabang", cabangIds)
            .not("skor_review", "is", null);

        const reviewMap = {};
        if (!reviewError && reviews) {
            reviews.forEach(r => {
                if (!reviewMap[r.id_cabang]) reviewMap[r.id_cabang] = { total: 0, count: 0 };
                reviewMap[r.id_cabang].total += r.skor_review;
                reviewMap[r.id_cabang].count++;
            });
        }

        const result = cabangList.map(c => {
            const tokoInfo = c.toko || {};
            const ratingData = reviewMap[c.id_cabang];
            const avgRating = ratingData ? (ratingData.total / ratingData.count) : 0;
            return {
                id_cabang: c.id_cabang,
                nama_cabang: c.nama_cabang,
                alamat_lengkap: c.alamat_lengkap,
                gambar: c.gambar,
                status_toko: c.status_toko,
                nama_toko: tokoInfo.nama_toko || null,
                logo_toko: tokoInfo.logo_toko || null,
                rating: avgRating > 0 ? avgRating.toFixed(1) : null,
                total_ulasan: ratingData ? ratingData.count : 0,
            };
        });

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1. [GET] List Cabang Aktif dengan Rating Asli
router.get("/", async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { all } = req.query;
        let query = supabaseAdmin
            .from("cabang")
            .select("*, toko:id_toko(nama_toko, logo_toko, deskripsi)")
            .order("created_at", { ascending: false });

        if (all !== "true") {
            query = query.eq("status_approval", "aktif").eq("status_toko", true);
        }

        const { data: cabangList, error } = await query;

        if (error) throw error;

        if (!cabangList || cabangList.length === 0) {
            return res.status(200).json([]);
        }

        // Ambil rating asli dari transaksi untuk setiap cabang
        const cabangIds = cabangList.map(c => c.id_cabang);
        const { data: reviews, error: reviewError } = await supabaseAdmin
            .from("transaksi")
            .select("id_cabang, skor_review")
            .in("id_cabang", cabangIds)
            .not("skor_review", "is", null);

        const reviewMap = {};
        if (!reviewError && reviews) {
            reviews.forEach(r => {
                if (!reviewMap[r.id_cabang]) reviewMap[r.id_cabang] = { total: 0, count: 0 };
                reviewMap[r.id_cabang].total += r.skor_review;
                reviewMap[r.id_cabang].count++;
            });
        }

        // Map flatten toko & rating
        const result = cabangList.map(c => {
            const tokoInfo = c.toko || {};
            const ratingData = reviewMap[c.id_cabang];
            const avgRating = ratingData ? (ratingData.total / ratingData.count) : 0;
            return {
                id_cabang: c.id_cabang,
                id_toko: c.id_toko,
                id_owner: c.id_owner,
                nama_cabang: c.nama_cabang,
                no_telp_cabang: c.no_telp_cabang,
                alamat_lengkap: c.alamat_lengkap,
                koordinat_gps: c.koordinat_gps,
                gambar: c.gambar,
                status_toko: c.status_toko,
                status_approval: c.status_approval,
                created_at: c.created_at,
                updated_at: c.updated_at,
                nama_toko: tokoInfo.nama_toko || null,
                logo_toko: tokoInfo.logo_toko || null,
                deskripsi_toko: tokoInfo.deskripsi || null,
                rating: avgRating > 0 ? avgRating.toFixed(1) : null,
            };
        });

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1b. [GET] List Cabang by Owner ID
router.get("/owner/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { data: cabangList, error } = await supabaseAdmin
            .from("cabang")
            .select("*, toko:id_toko(nama_toko, logo_toko, deskripsi)")
            .eq("id_owner", id)
            .order("created_at", { ascending: true });

        if (error) throw error;

        if (!cabangList || cabangList.length === 0) {
            return res.status(200).json({ data: [] });
        }

        // Ambil rating asli dari transaksi untuk setiap cabang
        const cabangIds = cabangList.map(c => c.id_cabang);
        const { data: reviews, error: reviewError } = await supabaseAdmin
            .from("transaksi")
            .select("id_cabang, skor_review")
            .in("id_cabang", cabangIds)
            .not("skor_review", "is", null);

        const reviewMap = {};
        if (!reviewError && reviews) {
            reviews.forEach(r => {
                if (!reviewMap[r.id_cabang]) reviewMap[r.id_cabang] = { total: 0, count: 0 };
                reviewMap[r.id_cabang].total += r.skor_review;
                reviewMap[r.id_cabang].count++;
            });
        }

        // Ambil teknisi aktif
        const { data: teknisiAktif, error: teknisiError } = await supabaseAdmin
            .from("teknisi")
            .select("id_cabang")
            .in("id_cabang", cabangIds)
            .eq("status_aktif", true);

        const teknisiMap = {};
        if (!teknisiError && teknisiAktif) {
            teknisiAktif.forEach(t => {
                if (!teknisiMap[t.id_cabang]) teknisiMap[t.id_cabang] = 0;
                teknisiMap[t.id_cabang]++;
            });
        }

        const result = cabangList.map(c => {
            const ratingData = reviewMap[c.id_cabang];
            const avgRating = ratingData ? (ratingData.total / ratingData.count) : 0;
            return {
                ...c,
                rating: avgRating > 0 ? avgRating.toFixed(1) : null,
                review_count: ratingData ? ratingData.count : 0,
                teknisi_aktif_count: teknisiMap[c.id_cabang] || 0
            };
        });

        res.status(200).json({ data: result });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. [POST] Tambah Cabang Baru
router.post("/", upload.single("gambar"), async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const {
            id_toko,
            id_owner,
            nama_cabang,
            no_telp_cabang,
            alamat_lengkap,
            koordinat_gps
        } = req.body;

        // Validasi Transaksi Aktif (Mencegah user daftar cabang saat masih ada pesanan berjalan)
        const { data: activeTrx, error: trxError } = await supabaseAdmin
            .from("transaksi")
            .select("id_transaksi")
            .eq("id_user", id_owner) // id_owner pada body merupakan id_user yang sedang login
            .not("status_servis", "in", '("selesai","dibatalkan","ditolak")')
            .limit(1);
        
        // Validasi Perangkat Aktif
        const { data: activeDevice, error: devError } = await supabaseAdmin
            .from("perangkat")
            .select("id_perangkat")
            .eq("id_user", id_owner)
            .not("status", "in", '("normal","selesai","dibatalkan")')
            .limit(1);

        if (trxError) throw trxError;
        if (devError) throw devError;

        if ((activeTrx && activeTrx.length > 0) || (activeDevice && activeDevice.length > 0)) {
            return res.status(400).json({
                message: "Akses ditolak. Pastikan Anda tidak memiliki pesanan (invoice) atau perangkat yang belum selesai diservis!",
            });
        }

        let gambarUrl = null;

        if (req.file) {
            const fileName = `gambar/cabang_gambar/${Date.now()}-${req.file.originalname}`;
            const compressedBuffer = await sharp(req.file.buffer)
                .resize(800, 800, { fit: "inside", withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toBuffer();

            const { error: uploadError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(fileName, compressedBuffer, {
                    contentType: "image/jpeg",
                });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(fileName);

            gambarUrl = publicUrlData.publicUrl;
        }

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .insert([
                {
                    id_toko,
                    id_owner,
                    nama_cabang,
                    no_telp_cabang,
                    alamat_lengkap,
                    koordinat_gps,
                    status_toko: true, // Boolean murni
                    gambar: gambarUrl,
                },
            ])
            .select()
            .single();

        if (error) throw error;
        res.status(201).json({
            message: "Cabang berhasil ditambahkan",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ─── [GET] Brand Summary (Rating & Review per Toko) ───
// Harus ditempatkan sebelum route /:id agar tidak bentrok
router.get("/brand-summary", async (req, res) => {
    try {
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        // Ambil semua cabang aktif dengan info toko
        const { data: cabangList, error } = await supabaseAdmin
            .from("cabang")
            .select("id_cabang, id_toko, gambar, created_at, toko:id_toko(nama_toko, logo_toko, deskripsi)")
            .eq("status_approval", "aktif")
            .eq("status_toko", true)
            .order("created_at", { ascending: true });

        if (error) throw error;

        if (!cabangList || cabangList.length === 0) {
            return res.status(200).json([]);
        }

        // Group by toko (data sudah terurut created_at ascending)
        const tokoMap = {};
        cabangList.forEach(c => {
            const idToko = c.id_toko;
            if (!tokoMap[idToko]) {
                const tokoInfo = c.toko || {};
                tokoMap[idToko] = {
                    id_toko: idToko,
                    nama_toko_asli: tokoInfo.nama_toko || "",
                    logo_toko: tokoInfo.logo_toko || "",
                    deskripsi: tokoInfo.deskripsi || "",
                    gambar: c.gambar || "",            // gambar cabang pertama (created_at terendah)
                    total_cabang: 0,
                    cabang_ids: [],
                };
            }
            tokoMap[idToko].total_cabang++;
            tokoMap[idToko].cabang_ids.push(c.id_cabang);
        });

        // Ambil semua review untuk semua cabang terkait
        const allCabangIds = Object.values(tokoMap).flatMap(t => t.cabang_ids);
        const { data: reviews, error: reviewError } = await supabaseAdmin
            .from("transaksi")
            .select("id_cabang, skor_review")
            .in("id_cabang", allCabangIds)
            .not("skor_review", "is", null);

        // Map skor per cabang
        const skorPerCabang = {};
        if (!reviewError && reviews) {
            reviews.forEach(r => {
                if (!skorPerCabang[r.id_cabang]) skorPerCabang[r.id_cabang] = [];
                skorPerCabang[r.id_cabang].push(r.skor_review);
            });
        }

        // Hitung agregat per toko
        const result = Object.values(tokoMap).map(t => {
            let totalSkor = 0;
            let totalReviews = 0;
            t.cabang_ids.forEach(cId => {
                const scores = skorPerCabang[cId] || [];
                scores.forEach(s => { totalSkor += s; totalReviews++; });
            });
            return {
                id_toko: t.id_toko,
                nama_toko_asli: t.nama_toko_asli,
                logo_toko: t.logo_toko,
                deskripsi: t.deskripsi,
                gambar: t.gambar,
                total_cabang: t.total_cabang,
                rating: totalReviews > 0 ? (totalSkor / totalReviews).toFixed(1) : "0",
                review_count: totalReviews.toString(),
            };
        });

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. [POST] Update Data Cabang
// Perhatikan: Menggunakan POST /update/:id agar multipart (file + text) terbaca sempurna oleh Node.js
router.post("/update/:id", upload.single("gambar"), async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError, user } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        // Verifikasi kepemilikan
        const { data: currentCabang, error: fetchError } = await supabaseAdmin
            .from("cabang")
            .select("id_owner")
            .eq("id_cabang", id)
            .single();
            
        const { data: profile } = await supabaseAdmin.from("pengguna").select("role").eq("id_user", user.id).single();
        const isAdmin = profile?.role === "admin";
            
        if (fetchError || !currentCabang || (!isAdmin && currentCabang.id_owner !== user.id)) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik cabang ini" });
        }

        const allowedFields = [
            "nama_cabang",
            "no_telp_cabang",
            "alamat_lengkap",
            "koordinat_gps",
            "status_approval",
            "status_toko",
        ];

        const updateData = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                // PAKSA KONVERSI BOOLEAN
                if (field === "status_toko") {
                    // Logika: Jika string "true", angka 1, atau boolean true, maka hasilnya true.
                    // Ini menangani input dari Laravel/Scribe yang sering mengirim teks.
                    const val = req.body[field];
                    updateData[field] = (val === "true" || val === "1" || val === true || val === "TRUE");
                } else {
                    updateData[field] = req.body[field];
                }
            }
        });

        // Logika Update Gambar
        if (req.file) {
            const fileName = `gambar/cabang_gambar/${Date.now()}-${req.file.originalname}`;
            const compressedBuffer = await sharp(req.file.buffer)
                .resize(800, 800, { fit: "inside", withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toBuffer();

            const { error: uploadError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(fileName, compressedBuffer, {
                    contentType: "image/jpeg",
                    upsert: true // Mengganti jika nama file bentrok
                });

            if (uploadError) throw uploadError;

            const { data: publicUrlData } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(fileName);

            updateData.gambar = publicUrlData.publicUrl;
        }

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .update(updateData)
            .eq("id_cabang", id)
            .select()
            .single();

        if (error) throw error;

        // SYNC JASA DAN PRODUK JIKA STATUS APPROVAL MENJADI AKTIF
        if (updateData.status_approval === 'aktif') {
            const currentCabang = data;

            // 1. Cari Cabang Pusat (Oldest created_at for the same id_toko)
            const { data: headOffice } = await supabaseAdmin
                .from("cabang")
                .select("*")
                .eq("id_toko", currentCabang.id_toko)
                .order("created_at", { ascending: true })
                .limit(1)
                .single();

            if (headOffice && headOffice.id_cabang !== currentCabang.id_cabang) {
                // 2. Hapus Jasa dan Produk lama di cabang ini (jika ada)
                await supabaseAdmin.from("katalog_jasa").delete().eq("id_cabang", currentCabang.id_cabang);

                const { data: oldProducts } = await supabaseAdmin
                    .from("katalog_produk")
                    .select("id_katalog_produk")
                    .eq("id_cabang", currentCabang.id_cabang);

                if (oldProducts && oldProducts.length > 0) {
                    const oldProdIds = oldProducts.map(p => p.id_katalog_produk);
                    await supabaseAdmin.from("katalog_produk_gambar").delete().in("id_katalog_produk", oldProdIds);
                    await supabaseAdmin.from("katalog_produk").delete().eq("id_cabang", currentCabang.id_cabang);
                }

                // 3. Copy Jasa dari Cabang Pusat
                const { data: services } = await supabaseAdmin
                    .from("katalog_jasa")
                    .select("*")
                    .eq("id_cabang", headOffice.id_cabang);

                if (services && services.length > 0) {
                    const servicesToInsert = services.map(s => {
                        const { id_katalog_jasa, created_at, ...rest } = s;
                        return { ...rest, id_cabang: currentCabang.id_cabang };
                    });
                    await supabaseAdmin.from("katalog_jasa").insert(servicesToInsert);
                }

                // 4. Copy Produk dari Cabang Pusat (Stok 0)
                const { data: products } = await supabaseAdmin
                    .from("katalog_produk")
                    .select("*, katalog_produk_gambar(*)")
                    .eq("id_cabang", headOffice.id_cabang);

                if (products && products.length > 0) {
                    for (const p of products) {
                        const { id_katalog_produk, created_at, katalog_produk_gambar, ...rest } = p;
                        const { data: newProd, error: prodErr } = await supabaseAdmin
                            .from("katalog_produk")
                            .insert({
                                ...rest,
                                id_cabang: currentCabang.id_cabang,
                                stok: 0
                            })
                            .select()
                            .single();

                        if (!prodErr && newProd && katalog_produk_gambar && katalog_produk_gambar.length > 0) {
                            const imagesToInsert = katalog_produk_gambar.map(img => ({
                                id_katalog_produk: newProd.id_katalog_produk,
                                url_gambar: img.url_gambar
                            }));
                            await supabaseAdmin.from("katalog_produk_gambar").insert(imagesToInsert);
                        }
                    }
                }
            }
        }

        res.status(200).json({
            message: "Data cabang berhasil diperbarui",
            data: data,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. [DELETE] Hapus Cabang
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError, user } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        // Verifikasi kepemilikan
        const { data: currentCabang, error: fetchError } = await supabaseAdmin
            .from("cabang")
            .select("id_owner")
            .eq("id_cabang", id)
            .single();
            
        const { data: profile } = await supabaseAdmin.from("pengguna").select("role").eq("id_user", user.id).single();
        const isAdmin = profile?.role === "admin";
            
        if (fetchError || !currentCabang || (!isAdmin && currentCabang.id_owner !== user.id)) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik cabang ini" });
        }

        const { error } = await supabaseAdmin
            .from("cabang")
            .delete()
            .eq("id_cabang", id);

        if (error) throw error;
        res.status(200).json({ message: "Cabang berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. [GET] List Cabang Berdasarkan Owner
router.get("/owner/:ownerId", async (req, res) => {
    try {
        const { ownerId } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .select("*")
            .eq("id_owner", ownerId)
            .order("created_at", { ascending: false });

        if (error) throw error;
        res.status(200).json({
            status: "success",
            data: data || []
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. [GET] Detail Cabang Berdasarkan ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { data, error } = await supabaseAdmin
            .from("cabang")
            .select("*, toko:id_toko(nama_toko, logo_toko, deskripsi)")
            .eq("id_cabang", id)
            .single();

        if (error) throw error;

        const tokoInfo = data.toko || {};
        data.nama_toko = tokoInfo.nama_toko || null;
        data.logo_toko = tokoInfo.logo_toko || null;
        data.deskripsi_toko = tokoInfo.deskripsi || null;
        delete data.toko;

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [GET] Detail Cabang dengan Statistik (Penghasilan, Rating, Review, Teknisi)
router.get("/:id/detail", async (req, res) => {
    try {
        const { id } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        // 1. Ambil data utama cabang
        const { data: cabang, error: cabangError } = await supabaseAdmin
            .from("cabang")
            .select("*, toko:id_toko(nama_toko, logo_toko, deskripsi)")
            .eq("id_cabang", id)
            .single();

        if (cabangError || !cabang) throw new Error("Cabang tidak ditemukan");

        // 2. Ambil semua transaksi terkait cabang ini yang sudah 'selesai'
        const { data: transaksiList, error: trxError } = await supabaseAdmin
            .from("transaksi")
            .select(`
                total_bayar, skor_review, komentar_review, gambar_review,
                pengguna:id_user(nama, gambar_profile),
                layanan_servis(id_layanan_servis, katalog_jasa(nama_layanan)),
                detail_transaksi(id_detail_transaksi, katalog_produk(nama_produk))
            `)
            .eq("id_cabang", id)
            .eq("status_servis", "selesai");

        if (trxError) throw trxError;

        // 3. Ambil daftar teknisi pada cabang ini
        //    Tabel `teknisi`: id_teknisi, id_cabang, id_user, status_aktif
        //    nama, gambar_profile, & no_telp diambil dari tabel `pengguna` via id_user
        const { data: teknisiList, error: teknisiError } = await supabaseAdmin
            .from("teknisi")
            .select("id_teknisi, id_cabang, status_aktif, pengguna:id_user(nama, gambar_profile, no_telp)")
            .eq("id_cabang", id);

        if (teknisiError) throw teknisiError;

        const teknisi = (teknisiList || []).map(t => {
            const penggunaInfo = t.pengguna || {};
            return {
                id_teknisi: t.id_teknisi,
                nama: penggunaInfo.nama || "Teknisi",
                foto_profile: penggunaInfo.gambar_profile || null,
                no_telp: penggunaInfo.no_telp ?? null,
                status_aktif: t.status_aktif ?? null,
            };
        });

        // 4. Kalkulasi Statistik
        let totalPenghasilan = 0;
        let totalSkor = 0;
        let jumlahReview = 0;
        let jumlahPuas = 0;
        let jumlahTidakPuas = 0;
        const reviews = [];

        transaksiList.forEach(t => {
            totalPenghasilan += Number(t.total_bayar || 0);
            if (t.skor_review) {
                totalSkor += t.skor_review;
                jumlahReview++;
                if (t.skor_review > 2) {
                    jumlahPuas++;
                } else {
                    jumlahTidakPuas++;
                }
            }
            if (t.komentar_review) {
                const layananList = (t.layanan_servis || []).map(ls => ls.katalog_jasa?.nama_layanan).filter(Boolean);
                const produkList = (t.detail_transaksi || []).map(dt => dt.katalog_produk?.nama_produk).filter(Boolean);
                reviews.push({
                    user: t.pengguna?.nama || "User",
                    gambar_profile: t.pengguna?.gambar_profile || null,
                    comment: t.komentar_review,
                    skor_review: t.skor_review || null,
                    gambar_review: t.gambar_review || null,
                    layanan: layananList,
                    produk: produkList
                });
            }
        });

        const rataRataSkor = jumlahReview > 0 ? (totalSkor / jumlahReview).toFixed(1) : 0;
        const persenPuas = jumlahReview > 0 ? ((jumlahPuas / jumlahReview) * 100).toFixed(0) : 0;

        // 5. Kriteria Aktif (Validasi Syarat Buka Toko)
        // a. Minimal ada satu teknisi yang aktif
        const hasTeknisiAktif = teknisi.some(t => t.status_aktif === true);

        // b. Minimal ada satu metode pembayaran aktif
        const { data: metodePembayaran, error: metodeError } = await supabaseAdmin
            .from("metode_pembayaran_toko")
            .select("id_toko")
            .eq("id_toko", cabang.id_toko)
            .eq("is_aktif", true)
            .limit(1);
        const hasCash = (!metodeError && metodePembayaran && metodePembayaran.length > 0);

        // c. Minimal ada satu jam operasional (yang tidak libur)
        const { data: jamOp, error: jamError } = await supabaseAdmin
            .from("jam_operasional")
            .select("toko_id")
            .eq("toko_id", cabang.id_toko)
            .eq("is_libur", false)
            .limit(1);
        const hasJamOperasional = (!jamError && jamOp && jamOp.length > 0);

        // d. Minimal ada satu produk dan jasa
        const { data: produk, error: produkError } = await supabaseAdmin
            .from("katalog_produk")
            .select("id_cabang")
            .eq("id_cabang", id)
            .limit(1);
        const hasProduk = (!produkError && produk && produk.length > 0);

        const { data: jasa, error: jasaError } = await supabaseAdmin
            .from("katalog_jasa")
            .select("id_cabang")
            .eq("id_cabang", id)
            .limit(1);
        const hasJasa = (!jasaError && jasa && jasa.length > 0);

        const kriteria_aktif = {
            has_teknisi: hasTeknisiAktif,
            has_cash: hasCash,
            has_jam_operasional: hasJamOperasional,
            has_produk: hasProduk,
            has_jasa: hasJasa
        };

        // 6. Gabungkan dan kirim response
        const tokoInfo = cabang.toko || {};
        const namaToko = tokoInfo.nama_toko || null;
        const logo_toko = tokoInfo.logo_toko || null;
        const deskripsi = tokoInfo.deskripsi || null;
        delete cabang.toko;

        res.status(200).json({
            ...cabang,
            nama_toko: namaToko,
            logo_toko: logo_toko,
            deskripsi_toko: deskripsi,
            total_penghasilan: totalPenghasilan,
            rata_rata_skor: rataRataSkor,
            jumlah_puas: jumlahPuas,
            jumlah_tidak_puas: jumlahTidakPuas,
            persen_puas: Number(persenPuas),
            total_teknisi: teknisi.length,
            teknisi: teknisi,
            reviews: reviews,
            kriteria_aktif: kriteria_aktif
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;