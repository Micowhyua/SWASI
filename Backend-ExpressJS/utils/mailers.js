import nodemailer from 'nodemailer';
import axios from 'axios';
import { normalizePhone } from './phone.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const OTP_EMAIL_SUBJECTS = {
  change_contact: 'Kode Verifikasi Perubahan Kontak',
  forgot_password: 'Kode Reset Password',
};

export const sendOTPEmail = async (email, otp, purpose = 'change_contact') => {
  try {
    await transporter.sendMail({
      from: '"Sidamukti Digital" <no-reply@sidamukti.com>',
      to: email,
      subject: OTP_EMAIL_SUBJECTS[purpose] ?? 'Kode Verifikasi',
      html: `
        <div style="font-family:sans-serif;max-width:400px;margin:auto;border:1px solid #ddd;padding:20px;border-radius:15px;">
          <h2 style="color:#2563eb;text-align:center;">Verifikasi Akun</h2>
          <p>Gunakan kode di bawah ini untuk konfirmasi perubahan data akun Anda:</p>
          <div style="background:#f3f4f6;padding:20px;text-align:center;font-size:32px;font-weight:bold;
                      letter-spacing:10px;color:#1e293b;border-radius:10px;margin:20px 0;">
            ${otp}
          </div>
          <p style="font-size:12px;color:#64748b;text-align:center;">Kode ini berlaku selama 5 menit.</p>
        </div>
      `,
    });
  } catch (error) {
    console.error('Email Error:', error);
    throw new Error('Gagal mengirim email verifikasi');
  }
};

export const sendWAOTP = async (phone, otp) => {
  try {
    // 1. Pastikan phone bersih dari '+', spasi, atau dash
    const cleanPhone = normalizePhone(phone);
    
    // ✅ FIX: Gunakan JSON Object biasa, bukan URLSearchParams
    const payload = {
      target: cleanPhone,
      message: `*SIDAMUKTI DIGITAL*\n\nKode verifikasi: *${otp}*\n\nJangan bagikan kode ini. Berlaku 5 menit.`,
      delay: '2' // Menghindari spam-block
    };

    const response = await axios.post(
      'https://api.fonnte.com/send',
      payload, // Kirim sebagai Object JSON
      { 
        headers: { 
          // Pastikan di file .env TOKEN-nya murni tanpa kata "Bearer "
          'Authorization': process.env.FONNTE_TOKEN,
          'Content-Type': 'application/json' // Tegaskan bahwa data berbentuk JSON
        },
        timeout: 10000 // Batas tunggu 10 detik agar tidak hang selamanya jika server down
      }
    );

    // Cek jika API Fonnte memberikan response false (misal: saldo habis atau token salah)
    if (response.data && response.data.status === false) {
       console.error('Fonnte API Error response:', response.data);
       throw new Error(response.data.reason || 'Fonnte gagal mengirim pesan');
    }

    return response.data;
  } catch (err) {
    console.error('sendWAOTP failed:', err.response?.data ?? err.message);
    // Lempar error agar controller tahu kalau WA gagal
    throw new Error('Gagal mengirim OTP ke WhatsApp. Pastikan nomor aktif.');
  }
};