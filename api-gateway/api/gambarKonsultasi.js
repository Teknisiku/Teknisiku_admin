const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");

const sharp = require("sharp");

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// [POST] Upload Gambar Konsultasi
// Diharapkan mengirim 'id_transaksi' dan satu atau lebih 'gambar'
router.post("/upload", upload.array("gambar", 5), async (req, res) => {
    try {
        console.log("--- Mulai Upload Gambar Konsultasi ---");
        const { id_transaksi } = req.body;
        console.log("ID Transaksi:", id_transaksi);
        
        if (!id_transaksi) {
            console.error("Error: ID Transaksi kosong");
            return res.status(400).json({ message: "ID Transaksi wajib diisi" });
        }

        const files = req.files;
        if (!files || files.length === 0) {
            console.error("Error: Tidak ada file gambar");
            return res.status(400).json({ message: "Tidak ada gambar yang diunggah" });
        }

        console.log("Jumlah File:", files.length);
        const uploadResults = [];

        for (const [index, file] of files.entries()) {
            console.log(`Memproses file ${index + 1}: ${file.originalname}`);
            
            // Mekanisme Pengecilan Gambar menggunakan Sharp
            const buffer = await sharp(file.buffer)
                .resize(1200, null, { withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toBuffer();

            const fileName = `${id_transaksi}-${uuidv4()}.jpg`;
            const filePath = `gambar/gambar_konsultasi_gambar/${fileName}`;

            console.log(`Mengunggah ke Storage: ${filePath}`);

            // 1. Upload ke Supabase Storage
            const { data: storageData, error: storageError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(filePath, buffer, {
                    contentType: "image/jpeg",
                    upsert: true,
                });

            if (storageError) {
                console.error("Storage Error:", storageError.message);
                throw storageError;
            }

            // 2. Ambil URL Publik
            const { data: urlData } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(filePath);

            const publicUrl = urlData.publicUrl;
            console.log("URL Publik:", publicUrl);

            // 3. Simpan ke tabel gambar_konsultasi
            console.log("Menyimpan ke Database...");
            const { data: dbData, error: dbError } = await supabaseAdmin
                .from("gambar_konsultasi")
                .insert([
                    {
                        id_transaksi,
                        url_gambar: publicUrl,
                    },
                ])
                .select()
                .single();

            if (dbError) {
                console.error("Database Error:", dbError.message);
                throw dbError;
            }
            
            uploadResults.push(dbData);
            console.log(`File ${index + 1} Selesai.`);
        }

        console.log("--- Semua Upload Selesai ---");
        res.status(201).json({
            message: "Gambar konsultasi berhasil diunggah",
            data: uploadResults,
        });
    } catch (error) {
        console.error("CRITICAL ERROR Upload Gambar Konsultasi:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] List Gambar per Transaksi
router.get("/transaksi/:id_transaksi", async (req, res) => {
    try {
        const { id_transaksi } = req.params;
        const { data, error } = await supabaseAdmin
            .from("gambar_konsultasi")
            .select("*")
            .eq("id_transaksi", id_transaksi);

        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
