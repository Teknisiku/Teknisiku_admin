const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Konfigurasi Multer Memory Storage & Limit 2MB
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 }, // Batas 2MB
});

const uploadTokoFiles = upload.fields([
    { name: 'logo_toko', maxCount: 1 },
    { name: 'surat_izin_usaha', maxCount: 1 }
]);

// Helper Upload ke Supabase Storage
const uploadToSupabase = async (file, folderPath) => {
    const fileExt = file.originalname.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folderPath}/${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from("teknisiku_storage")
        .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: true,
        });

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
        .from("teknisiku_storage")
        .getPublicUrl(filePath);

    return publicUrl;
};

// Helper: Autentikasi User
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

// --- ROUTES API TOKO ---

// 0. GET PUBLIC STATS
router.get("/public-stats", async (req, res) => {
    try {
        // 1. Total Mitra Toko
        const { count: countToko } = await supabase
            .from("toko")
            .select("*", { count: "exact", head: true });

        // 2. Total Cabang Tersebar
        const { count: countCabang } = await supabase
            .from("cabang")
            .select("*", { count: "exact", head: true })
            .eq("status_approval", "aktif")
            .eq("status_toko", true);

        // 3. Layanan Tersedia (produk + jasa dari cabang utama tiap toko)
        const { data: allCabang } = await supabase
            .from("cabang")
            .select("id_cabang, id_toko, created_at")
            .eq("status_approval", "aktif")
            .eq("status_toko", true)
            .order("created_at", { ascending: true });

        let totalLayanan = 0;
        
        if (allCabang && allCabang.length > 0) {
            // Filter cabang utama (id_toko unik, karena sudah diorder dari yang paling lama = dibuat pertama)
            const cabangUtamaMap = new Map();
            allCabang.forEach(c => {
                if (!cabangUtamaMap.has(c.id_toko)) {
                    cabangUtamaMap.set(c.id_toko, c.id_cabang);
                }
            });
            
            const cabangUtamaIds = Array.from(cabangUtamaMap.values());
            
            if (cabangUtamaIds.length > 0) {
                // Hitung total produk di cabang-cabang utama
                const { count: countProduk } = await supabase
                    .from("katalog_produk")
                    .select("*", { count: "exact", head: true })
                    .in("id_cabang", cabangUtamaIds);
                    
                // Hitung total jasa di cabang-cabang utama
                const { count: countJasa } = await supabase
                    .from("katalog_jasa")
                    .select("*", { count: "exact", head: true })
                    .in("id_cabang", cabangUtamaIds);
                    
                totalLayanan = (countProduk || 0) + (countJasa || 0);
            }
        }

        res.status(200).json({
            toko: countToko || 0,
            cabang: countCabang || 0,
            layanan: totalLayanan
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1. GET ALL TOKO
router.get("/", async (req, res) => {
    try {
        const { data, error } = await supabase.from("toko").select("*").order('created_at', { ascending: false });
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET TOKO BY USER ID (Owner)
router.get("/user/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        
        // Cari cabang yang dimiliki user ini
        const { data: cabang, error: cabangError } = await supabase
            .from("cabang")
            .select("id_toko")
            .eq("id_owner", userId)
            .limit(1)
            .single();
            
        if (cabangError && cabangError.code !== 'PGRST116') throw cabangError;
        if (!cabang) {
            return res.status(404).json({ message: "Toko tidak ditemukan untuk user ini" });
        }
        
        // Ambil data toko
        const { data: toko, error: tokoError } = await supabase
            .from("toko")
            .select("*")
            .eq("id_toko", cabang.id_toko)
            .single();
            
        if (tokoError) throw tokoError;
        res.status(200).json(toko);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. CREATE TOKO (POST)
router.post("/", uploadTokoFiles, async (req, res) => {
    try {
        const { error: authError, user } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { nama_toko, deskripsi } = req.body;
        let insertData = { nama_toko, deskripsi };

        if (req.files) {
            if (req.files['logo_toko']) {
                insertData.logo_toko = await uploadToSupabase(req.files['logo_toko'][0], 'gambar/toko_logo_toko');
            }
            if (req.files['surat_izin_usaha']) {
                insertData.surat_izin_usaha = await uploadToSupabase(req.files['surat_izin_usaha'][0], 'dokumen/toko_surat_izin_usaha');
            }
        }

        const { data, error } = await supabase.from("toko").insert([insertData]).select();
        if (error) throw error;
        res.status(201).json({ message: "Toko berhasil dibuat", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. UPDATE TOKO (Gunakan POST agar file terbaca sempurna)
router.post("/:id", uploadTokoFiles, async (req, res) => {
    try {
        const { error: authError, user } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { id } = req.params;

        // Check ownership
        const { data: cabang, error: cabangError } = await supabase
            .from("cabang")
            .select("id_cabang")
            .eq("id_toko", id)
            .eq("id_owner", user.id)
            .limit(1)
            .single();
            
        if (cabangError || !cabang) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik toko ini" });
        }

        const { nama_toko, deskripsi } = req.body;

        let updateData = {};
        if (nama_toko) updateData.nama_toko = nama_toko;
        if (deskripsi) updateData.deskripsi = deskripsi;

        if (req.files) {
            if (req.files['logo_toko']) {
                updateData.logo_toko = await uploadToSupabase(req.files['logo_toko'][0], 'gambar/toko_logo_toko');
            }
            if (req.files['surat_izin_usaha']) {
                updateData.surat_izin_usaha = await uploadToSupabase(req.files['surat_izin_usaha'][0], 'dokumen/toko_surat_izin_usaha');
            }
        }

        // Jalankan update ke Supabase
        const { data, error } = await supabase
            .from("toko")
            .update(updateData)
            .eq("id_toko", id)
            .select();

        if (error) throw error;

        if (!data || data.length === 0) {
            return res.status(404).json({ message: "Toko tidak ditemukan" });
        }

        res.status(200).json({ message: "Toko berhasil diperbarui", data: data[0] });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. DELETE TOKO
router.delete("/:id", async (req, res) => {
    try {
        const { error: authError, user } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { id } = req.params;

        // Check ownership
        const { data: cabang, error: cabangError } = await supabase
            .from("cabang")
            .select("id_cabang")
            .eq("id_toko", id)
            .eq("id_owner", user.id)
            .limit(1)
            .single();
            
        if (cabangError || !cabang) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik toko ini" });
        }

        const { error } = await supabase.from("toko").delete().eq("id_toko", id);
        if (error) throw error;
        res.status(200).json({ message: "Toko berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. LIST TOKO WITH RATINGS, BRANCH COUNT & PLATFORMS (Public)
router.get("/list", async (req, res) => {
    try {
        const { data: tokoList, error: tokoError } = await supabase
            .from("toko")
            .select("*")
            .order("nama_toko", { ascending: true });
        if (tokoError) throw tokoError;
        if (!tokoList || tokoList.length === 0) return res.status(200).json([]);

        // 2. Branch count per toko
        const { data: cabangData, error: cabangError } = await supabase
            .from("cabang")
            .select("id_toko, id_cabang, status_toko, created_at")
            .eq("status_approval", "aktif")
            .eq("status_toko", true)
            .order("created_at", { ascending: true });
        if (cabangError) throw cabangError;

        const branchCountMap = {};
        const cabangTokoMap = {};
        const cabangIds = [];
        const cabangUtamaMap = {};
        const isTokoOpenMap = {};

        if (cabangData) {
            cabangData.forEach(c => {
                branchCountMap[c.id_toko] = (branchCountMap[c.id_toko] || 0) + 1;
                cabangTokoMap[c.id_cabang] = c.id_toko;
                cabangIds.push(c.id_cabang);

                // Assuming the first branch fetched (oldest) is the main branch
                if (!cabangUtamaMap[c.id_toko]) {
                    cabangUtamaMap[c.id_toko] = c.id_cabang;
                    isTokoOpenMap[c.id_toko] = c.status_toko;
                } else if (c.status_toko) {
                    // If any branch is open, the Toko is open
                    isTokoOpenMap[c.id_toko] = true;
                }
            });
        }

        // Fetch catalog counts for main branches
        const cabangUtamaIds = Object.values(cabangUtamaMap);
        let totalLayananMap = {};
        if (cabangUtamaIds.length > 0) {
            const [{ data: jasaData }, { data: produkData }] = await Promise.all([
                supabase.from("katalog_jasa").select("id_cabang").in("id_cabang", cabangUtamaIds),
                supabase.from("katalog_produk").select("id_cabang").in("id_cabang", cabangUtamaIds)
            ]);

            if (jasaData) {
                jasaData.forEach(j => {
                    totalLayananMap[j.id_cabang] = (totalLayananMap[j.id_cabang] || 0) + 1;
                });
            }
            if (produkData) {
                produkData.forEach(p => {
                    totalLayananMap[p.id_cabang] = (totalLayananMap[p.id_cabang] || 0) + 1;
                });
            }
        }

        // 3. Ratings from transaksi
        let reviewMap = {};
        if (cabangIds.length > 0) {
            const { data: reviews, error: reviewError } = await supabase
                .from("transaksi")
                .select("id_cabang, skor_review")
                .in("id_cabang", cabangIds)
                .not("skor_review", "is", null);
            if (!reviewError && reviews) {
                reviews.forEach(r => {
                    const idToko = cabangTokoMap[r.id_cabang];
                    if (!idToko) return;
                    if (!reviewMap[idToko]) reviewMap[idToko] = { total: 0, count: 0 };
                    reviewMap[idToko].total += r.skor_review;
                    reviewMap[idToko].count++;
                });
            }
        }

        // 4. Platforms per toko
        const { data: tokoPlatforms, error: tpError } = await supabase
            .from("toko_platform")
            .select("id_toko, platform_kategori:id_platform(nama_platform)");
        if (tpError) throw tpError;

        const platformMap = {};
        if (tokoPlatforms) {
            tokoPlatforms.forEach(tp => {
                if (!platformMap[tp.id_toko]) platformMap[tp.id_toko] = [];
                const name = tp.platform_kategori?.nama_platform;
                if (name) platformMap[tp.id_toko].push(name);
            });
        }

        // 5. Build result
        const result = tokoList.map(toko => {
            const idToko = toko.id_toko;
            const rd = reviewMap[idToko];
            const avgRating = rd ? (rd.total / rd.count) : 0;
            const mainCabangId = cabangUtamaMap[idToko];

            return {
                id_toko: idToko,
                nama_toko: toko.nama_toko,
                logo_toko: toko.logo_toko,
                deskripsi: toko.deskripsi,
                total_cabang: branchCountMap[idToko] || 0,
                rating: avgRating > 0 ? Number(avgRating.toFixed(1)) : null,
                review_count: rd?.count || 0,
                platform: platformMap[idToko] || [],
                is_open: isTokoOpenMap[idToko] || false,
                total_layanan: mainCabangId ? (totalLayananMap[mainCabangId] || 0) : 0,
            };
        });

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. SEARCH TOKO BY NAME (Public)
router.get("/search", async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim().length === 0) {
            return res.redirect("/list");
        }

        const { data, error } = await supabase
            .from("toko")
            .select("id_toko, nama_toko, logo_toko, deskripsi")
            .ilike("nama_toko", `%${q.trim()}%`)
            .order("nama_toko", { ascending: true });

        if (error) throw error;

        // Also get branch count and main branch catalog count for each
        const ids = data.map(t => t.id_toko);
        let branchCountMap = {};
        let cabangUtamaMap = {};
        let isTokoOpenMap = {};
        let totalLayananMap = {};

        if (ids.length > 0) {
            const { data: cabangData } = await supabase
                .from("cabang")
                .select("id_toko, id_cabang, status_toko, created_at")
                .in("id_toko", ids)
                .eq("status_approval", "aktif")
                .eq("status_toko", true)
                .order("created_at", { ascending: true });

            if (cabangData) {
                cabangData.forEach(c => {
                    branchCountMap[c.id_toko] = (branchCountMap[c.id_toko] || 0) + 1;
                    if (!cabangUtamaMap[c.id_toko]) {
                        cabangUtamaMap[c.id_toko] = c.id_cabang;
                        isTokoOpenMap[c.id_toko] = c.status_toko;
                    } else if (c.status_toko) {
                        isTokoOpenMap[c.id_toko] = true;
                    }
                });
            }

            const cabangUtamaIds = Object.values(cabangUtamaMap);
            if (cabangUtamaIds.length > 0) {
                const [{ data: jasaData }, { data: produkData }] = await Promise.all([
                    supabase.from("katalog_jasa").select("id_cabang").in("id_cabang", cabangUtamaIds),
                    supabase.from("katalog_produk").select("id_cabang").in("id_cabang", cabangUtamaIds)
                ]);

                if (jasaData) {
                    jasaData.forEach(j => {
                        totalLayananMap[j.id_cabang] = (totalLayananMap[j.id_cabang] || 0) + 1;
                    });
                }
                if (produkData) {
                    produkData.forEach(p => {
                        totalLayananMap[p.id_cabang] = (totalLayananMap[p.id_cabang] || 0) + 1;
                    });
                }
            }
        }

        const result = data.map(t => {
            const mainCabangId = cabangUtamaMap[t.id_toko];
            return {
                ...t,
                total_cabang: branchCountMap[t.id_toko] || 0,
                is_open: isTokoOpenMap[t.id_toko] || false,
                total_layanan: mainCabangId ? (totalLayananMap[mainCabangId] || 0) : 0,
            };
        });

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 7. GET ANTRIAN SETTINGS
router.get("/antrian-settings/:id_toko", async (req, res) => {
    try {
        const { id_toko } = req.params;
        const { data, error } = await supabase
            .from("tipe_antrian_toko")
            .select("*")
            .eq("id_toko", id_toko)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116: JSON object requested, but no rows returned

        // Jika data belum ada, berikan default value sesuai instruksi DB
        if (!data) {
            return res.status(200).json({
                id_toko,
                harga_regular: 0,
                keterangan_regular: 'Layanan servis standar',
                estimasi_regular: '2-4 Hari',
                is_express_active: false,
                harga_express: 25000,
                keterangan_express: 'Layanan servis prioritas',
                estimasi_express: '< 1 Hari'
            });
        }

        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. SAVE/UPDATE ANTRIAN SETTINGS (POST)
router.post("/antrian-settings/:id_toko", async (req, res) => {
    try {
        const { error: authError, user } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { id_toko } = req.params;

        // Check ownership
        const { data: cabang, error: cabangError } = await supabase
            .from("cabang")
            .select("id_cabang")
            .eq("id_toko", id_toko)
            .eq("id_owner", user.id)
            .limit(1)
            .single();
            
        if (cabangError || !cabang) {
            return res.status(403).json({ message: "Akses ditolak: Anda bukan pemilik toko ini" });
        }

        const {
            harga_regular,
            keterangan_regular,
            estimasi_regular,
            is_express_active,
            harga_express,
            keterangan_express,
            estimasi_express
        } = req.body;

        const updateData = {
            id_toko,
            harga_regular,
            keterangan_regular,
            estimasi_regular,
            is_express_active,
            harga_express,
            keterangan_express,
            estimasi_express,
            updated_at: new Date()
        };

        const { data, error } = await supabase
            .from("tipe_antrian_toko")
            .upsert(updateData)
            .select()
            .single();

        if (error) throw error;
        res.status(200).json({
            message: "Pengaturan antrian berhasil disimpan",
            data
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;