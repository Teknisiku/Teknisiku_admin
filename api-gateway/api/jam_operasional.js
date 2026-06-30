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
            toko_id,
            hari,
            jam_buka,
            jam_tutup,
            is_libur,
        } = req.body;

        const { data, error } = await supabaseAdmin
            .from("jam_operasional")
            .insert([
                {
                    toko_id,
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
            "toko_id",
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

// 5. [GET] Jam Operasional by Toko (all 7 days)
router.get("/toko/:id_toko", async (req, res) => {
    try {
        const { id_toko } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const { data, error } = await supabaseAdmin
            .from("jam_operasional")
            .select("*")
            .eq("toko_id", id_toko)
            .order("hari", { ascending: true });

        if (error) throw error;

        // Urutkan berdasarkan hari dalam seminggu
        const hariOrder = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
        const sorted = (data || []).sort((a, b) => {
            return hariOrder.indexOf(a.hari) - hariOrder.indexOf(b.hari);
        });

        res.status(200).json(sorted);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. [POST] Bulk Upsert Jam Operasional by Toko
router.post("/toko/:id_toko", async (req, res) => {
    try {
        const { id_toko } = req.params;
        const { error: authError } = await getAuthUser(req);
        if (authError) return res.status(401).json({ message: authError });

        const days = req.body; // Expect array of { hari, jam_buka, jam_tutup, is_libur }

        if (!Array.isArray(days) || days.length === 0) {
            return res.status(400).json({ message: "Data hari tidak valid" });
        }

        // Validasi setiap hari
        const validHari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
        for (const day of days) {
            if (!validHari.includes(day.hari)) {
                return res.status(400).json({ message: `Hari "${day.hari}" tidak valid` });
            }
        }

        // Hapus existing records for this toko
        await supabaseAdmin
            .from("jam_operasional")
            .delete()
            .eq("toko_id", id_toko);

        // Insert new records
        const recordsToInsert = days.map(day => ({
            toko_id: id_toko,
            hari: day.hari,
            jam_buka: day.jam_buka || null,
            jam_tutup: day.jam_tutup || null,
            is_libur: day.is_libur || false,
        }));

        const { data, error } = await supabaseAdmin
            .from("jam_operasional")
            .insert(recordsToInsert)
            .select();

        if (error) throw error;

        res.status(200).json({
            message: "Jam operasional berhasil disimpan",
            data: data || [],
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 7. [GET] Status Buka/Tutup untuk semua cabang
// Query param: ?id_cabang=xxx (optional, if not provided returns for all)
// Jam operasional disimpan per-toko, jadi lookup via cabang -> id_toko -> jam_operasional
router.get("/status", async (req, res) => {
    try {
        const { id_cabang } = req.query;

        let cabangQuery = supabaseAdmin.from("cabang").select("id_cabang, nama_cabang, id_toko");
        if (id_cabang) {
            cabangQuery = cabangQuery.eq("id_cabang", id_cabang);
        }
        const { data: cabangList, error: cabangError } = await cabangQuery;
        if (cabangError) throw cabangError;

        if (!cabangList || cabangList.length === 0) {
            return res.status(200).json([]);
        }

        // Get all jam_operasional for the toko of these cabang
        const tokoIds = [...new Set(cabangList.map(c => c.id_toko).filter(Boolean))];
        const { data: allJam, error: jamError } = await supabaseAdmin
            .from("jam_operasional")
            .select("*")
            .in("toko_id", tokoIds.length > 0 ? tokoIds : [null]);

        if (jamError) throw jamError;

        // Map jam_operasional by toko_id
        const jamByToko = {};
        (allJam || []).forEach(jam => {
            if (!jamByToko[jam.toko_id]) jamByToko[jam.toko_id] = {};
            jamByToko[jam.toko_id][jam.hari] = jam;
        });

        const now = new Date();
        const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
        const todayName = days[now.getDay()];
        const currentTime = now.toTimeString().slice(0, 8);

        const results = cabangList.map(cabang => {
            const jamHariIni = jamByToko[cabang.id_toko]?.[todayName];
            let isOpen = false;

            if (jamHariIni && !jamHariIni.is_libur && jamHariIni.jam_buka && jamHariIni.jam_tutup) {
                isOpen = currentTime >= jamHariIni.jam_buka && currentTime <= jamHariIni.jam_tutup;
            }

            return {
                id_cabang: cabang.id_cabang,
                nama_cabang: cabang.nama_cabang,
                hari: todayName,
                jam_buka: jamHariIni?.jam_buka || null,
                jam_tutup: jamHariIni?.jam_tutup || null,
                is_libur: jamHariIni?.is_libur || false,
                is_open: isOpen,
            };
        });

        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;