const express = require("express");
const router = express.Router();
const midtransClient = require("midtrans-client");
const { createClient } = require("@supabase/supabase-js");

const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
);

// Create Midtrans Snap client
const snap = new midtransClient.Snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === "true",
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
});

// [GET] Test Notification Endpoint (Public)
// Diakses lewat /api/pembayaran/notification
router.get("/notification", (req, res) => {
    res.status(200).send("Endpoint Notification Pembayaran Aktif (Gunakan POST untuk Midtrans)");
});

// [POST] Webhook Notification from Midtrans (Public)
// Diakses lewat /api/pembayaran/notification
router.post("/notification", async (req, res) => {
    try {
        const notificationJson = req.body;
        let statusResponse;

        try {
            // Verifikasi notifikasi ke Midtrans
            statusResponse = await snap.transaction.notification(notificationJson);
        } catch (midtransError) {
            console.warn("Midtrans API Verification Failed (Fallback to request body):", midtransError.message);
            // Fallback: Gunakan data dari request body jika verifikasi API gagal (biasanya saat testing manual)
            statusResponse = notificationJson;
        }

        const orderId = statusResponse.order_id;
        const transactionStatus = statusResponse.transaction_status;
        const fraudStatus = statusResponse.fraud_status;

        console.log(`Processing notification: Order ID: ${orderId}, Status: ${transactionStatus}`);

        if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
            if (fraudStatus === 'accept' || !fraudStatus || fraudStatus === '') {
                console.log(`Searching for transaction with order_id: ${orderId}...`);
                
                // Find transaction by order_id in JSONB metadata
                const { data: trx, error: findError } = await supabaseAdmin
                    .from("transaksi")
                    .select("id_transaksi, status_servis, id_perangkat")
                    .filter('metadata_pembayaran->>order_id', 'eq', orderId)
                    .single();

                if (findError || !trx) {
                    console.error("Transaction not found for orderId:", orderId);
                    return res.status(404).json({ message: "Transaction not found" });
                }

                console.log(`Found transaction: ${trx.id_transaksi}. Updating status to SELESAI...`);

                // Payment Success - Update status to selesai
                const { error: updateError } = await supabaseAdmin
                    .from("transaksi")
                    .update({ status_servis: "selesai" })
                    .eq("id_transaksi", trx.id_transaksi);
                
                if (updateError) {
                    console.error("Update failed:", updateError.message);
                } else {
                    console.log(`SUCCESS: Transaction ${trx.id_transaksi} marked as SELESAI`);
                    
                    if (trx.id_perangkat) {
                        await supabaseAdmin
                            .from("perangkat")
                            .update({ status: "normal" })
                            .eq("id_perangkat", trx.id_perangkat);
                    }
                }
            }
        }
        res.status(200).send("OK");
    } catch (error) {
        console.error("Notification Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [GET] List Metode Pembayaran Aktif berdasarkan Toko
// Query params: ?id_toko=...
router.get("/methods", async (req, res) => {
    try {
        const { id_toko } = req.query;
        let query = supabaseAdmin.from("metode_pembayaran_toko").select("*").eq("is_aktif", true);
        
        if (id_toko) {
            query = query.eq("id_toko", id_toko);
        } else {
            // Jika id_toko tidak dikirim, ambil yang default (global)
            query = query.is("id_toko", null);
        }

        const { data, error } = await query;
        if (error) throw error;
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// [POST] Buat Transaksi Pembayaran (Midtrans Snap)
router.post("/create-transaction", async (req, res) => {
    try {
        const { id_transaksi, amount, customer_details, item_details } = req.body;

        const parameter = {
            transaction_details: {
                order_id: `TRX-${id_transaksi.substring(0, 8)}-${Date.now()}`,
                gross_amount: amount
            },
            customer_details: customer_details,
            item_details: item_details,
            callbacks: {
                finish: `teknisiku://payment-success`
            }
        };

        const transaction = await snap.createTransaction(parameter);
        
        console.log(`Saving metadata for transaction ${id_transaksi}:`, {
            order_id: parameter.transaction_details.order_id,
            snap_token: transaction.token
        });

        // Simpan token/url ke database transaksi
        const { error: updateErr } = await supabaseAdmin
            .from("transaksi")
            .update({ 
                metadata_pembayaran: { 
                    snap_token: transaction.token,
                    snap_url: transaction.redirect_url,
                    order_id: parameter.transaction_details.order_id
                }
            })
            .eq("id_transaksi", id_transaksi);

        if (updateErr) {
            console.error("FAILED to save metadata to Supabase:", updateErr.message);
            throw new Error("Gagal menyimpan metadata pembayaran ke database");
        }

        console.log("Metadata saved successfully.");
        res.status(200).json(transaction);
    } catch (error) {
        console.error("Midtrans Error:", error.message);
        res.status(500).json({ message: error.message });
    }
});

// [POST] Toggle Metode Pembayaran Toko (Enable/Disable)
router.post("/toggle", async (req, res) => {
    try {
        const { id_toko, jenis_pembayaran, nama_penyedia, is_aktif } = req.body;
        
        console.log(`[TOGGLE PAYMENT] Toko: ${id_toko}, Method: ${jenis_pembayaran} (${nama_penyedia}), Status: ${is_aktif}`);

        const { data, error } = await supabaseAdmin
            .from("metode_pembayaran_toko")
            .upsert({ 
                id_toko: id_toko, 
                jenis_pembayaran: jenis_pembayaran, 
                nama_penyedia: nama_penyedia, 
                is_aktif: is_aktif 
            }, {
                onConflict: 'id_toko, jenis_pembayaran, nama_penyedia' 
            })
            .select();

        if (error) {
            console.error("UPSERT ERROR:", error.message, error.details);
            throw error;
        }

        res.status(200).json({ message: "Pengaturan pembayaran berhasil diperbarui", data });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
