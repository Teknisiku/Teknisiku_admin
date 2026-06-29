const express = require("express");
const router = express.Router();
const { createClient } = require("@supabase/supabase-js");
const path = require("path");
const multer = require("multer");
const sharp = require("sharp");

require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // Batasi maksimal 10MB
});

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
);

// Client Admin (Pakai Service Role Key) - Buat narik data tembus RLS
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

router.get("/profile", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === GET ALL USERS (BYPASS MODE) ===`);

    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Cek dulu tokennya valid atau nggak pake client biasa
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        // 2. Tarik data profil milik user ini saja
        const { data: profile, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .select("*")
            .eq("id_user", user.id)
            .single();

        if (dbError) throw dbError;

        console.log(
            `[${requestId}] Success: Profile for ${user.email} fetched!`,
        );
        return res.json(profile);
    } catch (error) {
        console.error(`[${requestId}] ERROR:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

// Cukup "/profile" karena prefix "/api/user" sudah diatur di index.js
router.post("/profile", upload.single("gambar_profile"), async (req, res) => {
    try {
        // Karena di index.js sudah ada authenticateToken,
        // harusnya req.user sudah terisi (tergantung isi middleware kamu)
        // Tapi kita ambil manual lagi dari header biar aman:
        const token = req.headers.authorization?.split(" ")[1];
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);

        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        const { nama, no_telp } = req.body;
        const file = req.file;
        console.log(
            `[${Date.now()}] UpdateProfile - User: ${user.id}, File: ${file ? "Ada" : "Kosong"}`,
        );

        if (!nama) return res.status(400).json({ message: "Nama wajib diisi" });

        // 1. Definisikan updates. JANGAN masukkan gambar_profile dulu di sini.
        const updates = { nama };
        if (no_telp !== undefined) {
            updates.no_telp = no_telp;
        }

        // 2. Jika ada file, upload ke Supabase Storage
        if (file) {
            // === LOGIKA HAPUS FILE LAMA ===
            const { data: oldProfile } = await supabaseAdmin
                .from("pengguna")
                .select("gambar_profile")
                .eq("id_user", user.id)
                .single();

            if (oldProfile?.gambar_profile) {
                try {
                    // Ambil path setelah nama bucket 'teknisiku_storage/'
                    const url = oldProfile.gambar_profile;
                    const pathParts = url.split("teknisiku_storage/");
                    if (pathParts.length > 1) {
                        const oldFilePath = pathParts[1];
                        await supabaseAdmin.storage
                            .from("teknisiku_storage")
                            .remove([oldFilePath]);
                        console.log(
                            `[Storage] Berhasil menghapus file lama: ${oldFilePath}`,
                        );
                    }
                } catch (err) {
                    console.error(
                        "[Storage] Gagal menghapus file lama (mungkin sudah terhapus):",
                        err.message,
                    );
                }
            }

            const fileExt = file.originalname.split(".").pop();
            // Gunakan nama unik atau tetap (upsert)
            const fileName = `profile-${user.id}-${Date.now()}.${fileExt}`;
            const filePath = `gambar/pengguna_gambar_profile/${fileName}`;

            // Mekanisme Pengecilan Gambar menggunakan Sharp
            const compressedBuffer = await sharp(file.buffer)
                .resize(800, 800, { fit: "inside", withoutEnlargement: true })
                .jpeg({ quality: 80 })
                .toBuffer();

            const { error: uploadError } = await supabaseAdmin.storage
                .from("teknisiku_storage")
                .upload(filePath, compressedBuffer, {
                    contentType: "image/jpeg",
                    upsert: true,
                });

            if (uploadError) throw uploadError;

            const {
                data: { publicUrl },
            } = supabaseAdmin.storage
                .from("teknisiku_storage")
                .getPublicUrl(filePath);

            // Tambahkan field gambar_profile ke objek updates HANYA jika upload berhasil
            updates.gambar_profile = publicUrl;
            console.log(`[Storage] Berhasil upload: ${publicUrl}`);
        }

        // 3. Update database. Jika file kosong, updates hanya berisi { nama },
        // sehingga gambar_profile di DB tidak akan berubah (tetap nilai lamanya).
        const { data: updated, error: uError } = await supabaseAdmin
            .from("pengguna")
            .update(updates)
            .eq("id_user", user.id)
            .select()
            .single();

        if (uError) throw uError;
        res.json({ message: "Update Berhasil", data: updated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.delete("/profile", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);

        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        // 1. Ambil info profil untuk mencari path file lama
        const { data: profile } = await supabaseAdmin
            .from("pengguna")
            .select("gambar_profile")
            .eq("id_user", user.id)
            .single();

        if (profile?.gambar_profile) {
            try {
                const url = profile.gambar_profile;
                const pathParts = url.split("teknisiku_storage/");
                if (pathParts.length > 1) {
                    const filePath = pathParts[1];
                    await supabaseAdmin.storage
                        .from("teknisiku_storage")
                        .remove([filePath]);
                    console.log(
                        `[Storage] Berhasil menghapus foto profil: ${filePath}`,
                    );
                }
            } catch (err) {
                console.error("[Storage] Gagal menghapus file:", err.message);
            }
        }

        // 2. Update database set gambar_profile ke NULL
        const { data: updated, error: uError } = await supabaseAdmin
            .from("pengguna")
            .update({ gambar_profile: null })
            .eq("id_user", user.id)
            .select()
            .single();

        if (uError) throw uError;

        res.json({ message: "Foto profil berhasil dihapus", data: updated });
    } catch (error) {
        console.error("DeleteProfileError:", error.message);
        res.status(500).json({ message: error.message });
    }
});

router.post("/change-password", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === CHANGE PASSWORD ===`);
    
    try {
        const { old_password, password } = req.body;
        const userId = req.user?.id;

        if (!old_password)
            return res
                .status(400)
                .json({ message: "Password saat ini wajib diisi" });

        if (!password)
            return res
                .status(400)
                .json({ message: "Password baru wajib diisi" });

        if (!userId) {
            return res.status(401).json({ message: "User ID tidak ditemukan dalam token" });
        }

        // Cek apakah user login via Google (tidak boleh ganti password)
        const { data: authUser, error: authUserError } = await supabaseAdmin.auth.admin.getUserById(userId);
        if (authUserError) throw authUserError;

        const identities = authUser?.user?.identities ?? [];
        const isGoogleUser = identities.some(i => i.provider === 'google');
        if (isGoogleUser) {
            return res.status(403).json({ message: "Akun Google tidak dapat mengubah password" });
        }

        // VERIFIKASI PASSWORD LAMA SEBELUM MENGGANTI
        const { error: signInError } = await supabase.auth.signInWithPassword({
            email: authUser.user.email,
            password: old_password
        });
        
        if (signInError) {
            return res.status(400).json({ message: "Password saat ini salah" });
        }

        // Gunakan Admin Client untuk update password berdasarkan User ID
        // Ini tidak butuh session karena pakai Service Role Key
        const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, { 
            password: password 
        });

        if (error) throw error;
        
        console.log(`[${requestId}] Success: Password for user ${userId} updated!`);
        res.json({ message: "Password berhasil diperbarui" });
    } catch (error) {
        console.error(`[${requestId}] Error:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

// --- CREATE ADMIN (Admin Only) ---
router.post("/create-admin", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === CREATE NEW ADMIN ===`);

    try {
        const { nama, email, password } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({ message: "Nama, Email, dan Password wajib diisi" });
        }

        // 1. Buat User di Supabase Auth (Gunakan Admin Client agar tidak butuh konfirmasi email)
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: email,
            password: password,
            email_confirm: true, // Langsung konfirmasi biar bisa login
            user_metadata: { nama: nama }
        });

        if (authError) {
            console.error(`[${requestId}] Auth Error:`, authError.message);
            return res.status(400).json({ message: authError.message });
        }

        const newUser = authData.user;

        // 2. Update tabel pengguna yang sudah dibuat otomatis oleh trigger Supabase
        // Kita beri role ADMIN dan nama yang diinput
        const { data: profile, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .update({
                nama: nama,
                role: "admin",
                is_verified: true
            })
            .eq("id_user", newUser.id)
            .select()
            .single();

        if (dbError) {
            // Rollback auth user jika insert DB gagal
            await supabaseAdmin.auth.admin.deleteUser(newUser.id);
            console.error(`[${requestId}] DB Error:`, dbError.message);
            return res.status(500).json({ message: "Gagal membuat profil admin di database" });
        }

        console.log(`[${requestId}] Success: Admin ${email} created!`);
        return res.status(201).json({ message: "Admin berhasil dibuat", data: profile });

    } catch (error) {
        console.error(`[${requestId}] UNEXPECTED ERROR:`, error.message);
        res.status(500).json({ message: "Terjadi kesalahan sistem" });
    }
});

// --- DELETE ADMIN (Admin Only) ---
router.delete("/delete-admin/:id_user", async (req, res) => {
    const requestId = Date.now();
    const { id_user } = req.params;
    console.log(`\n[${requestId}] === DELETE ADMIN: ${id_user} ===`);

    try {
        if (!id_user) {
            return res.status(400).json({ message: "ID User wajib ada" });
        }

        // 1. Hapus User dari Supabase Auth
        // Ini akan otomatis menghapus di tabel pengguna jika ada ON DELETE CASCADE
        // atau jika tidak ada, kita hapus manual setelah ini.
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id_user);

        if (authError) {
            console.error(`[${requestId}] Auth Delete Error:`, authError.message);
            return res.status(400).json({ message: authError.message });
        }

        // 2. Hapus manual dari tabel pengguna (untuk memastikan jika tidak ada cascade)
        const { error: dbError } = await supabaseAdmin
            .from("pengguna")
            .delete()
            .eq("id_user", id_user);

        if (dbError) {
            console.warn(`[${requestId}] DB Delete Warning (Mungkin sudah terhapus oleh cascade):`, dbError.message);
        }

        console.log(`[${requestId}] Success: Admin ${id_user} deleted!`);
        return res.json({ message: "Admin berhasil dihapus" });

    } catch (error) {
        console.error(`[${requestId}] UNEXPECTED ERROR:`, error.message);
        res.status(500).json({ message: "Terjadi kesalahan sistem" });
    }
});

router.get("/all", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === GET ALL USERS FOR DASHBOARD ===`);

    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // Cek token valid
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        // TARIK SEMUA DATA + RELASI TEKNISI (CABANG) + MANAGED CABANG (UNTUK OWNER)
        // Gunakan !id_user dan !id_owner untuk eksplisit menyebutkan FK mana yang dipakai
        const { data: allUsers, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .select(`
                *,
                teknisi:teknisi!id_user (
                    id_teknisi,
                    deskripsi,
                    id_cabang,
                    cabang (
                        id_cabang,
                        nama_cabang,
                        id_owner,
                        owner:pengguna!id_owner (
                            nama
                        )
                    )
                ),
                managed_cabang:cabang!id_owner (
                    id_cabang,
                    nama_cabang,
                    status_approval
                )
            `);

        if (dbError) {
            console.error(`[${requestId}] DB JOIN ERROR:`, dbError.message);
            return res.status(500).json({
                message: "DB Join Error",
                error: dbError.message,
                details: dbError.details,
                hint: dbError.hint
            });
        }

        console.log(
            `[${requestId}] Success: ${allUsers.length} users fetched (with relations)!`,
        );
        return res.json(allUsers);
    } catch (error) {
        console.error(`[${requestId}] ERROR:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

// --- UPDATE FCM TOKEN (Untuk Push Notification Flutter) ---
router.post("/update-fcm", async (req, res) => {
    const requestId = Date.now();
    console.log(`\n[${requestId}] === UPDATE FCM TOKEN ===`);

    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        // 1. Validasi token session dari mobile app
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser(token);
        if (authError || !user)
            return res.status(401).json({ message: "Token Invalid" });

        const { fcm_token } = req.body;
        if (!fcm_token) {
            return res.status(400).json({ message: "FCM Token wajib diisi" });
        }

        console.log(`[${requestId}] Mengupdate FCM Token untuk user: ${user.id}`);

        // 2. Update field fcm_token di tabel 'pengguna'
        const { data: updatedProfile, error: dbError } = await supabaseAdmin
            .from("pengguna")
            .update({ fcm_token: fcm_token })
            .eq("id_user", user.id)
            .select()
            .single();

        if (dbError) throw dbError;

        console.log(`[${requestId}] Success: FCM Token berhasil diperbarui!`);
        return res.json({
            message: "FCM Token berhasil diperbarui",
            data: updatedProfile
        });

    } catch (error) {
        console.error(`[${requestId}] ERROR UPDATE FCM Ext:`, error.message);
        res.status(500).json({ message: error.message });
    }
});

// --- UPDATE ROLE (Admin Only / Gateway Internal) ---
router.post("/update-role/:id_user", async (req, res) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthenticated" });

        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ message: "Token Invalid" });

        const { data: profile } = await supabaseAdmin.from("pengguna").select("role").eq("id_user", user.id).single();
        if (profile?.role !== "admin") {
            return res.status(403).json({ message: "Akses ditolak" });
        }

        const { id_user } = req.params;
        const { role } = req.body;

        const { data, error } = await supabaseAdmin
            .from("pengguna")
            .update({ role: role })
            .eq("id_user", id_user)
            .select()
            .single();

        if (error) throw error;
        return res.json({ message: `Role updated to ${role}`, data });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

module.exports = router;
