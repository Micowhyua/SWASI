// utils/otp.js
// Centralized OTP logic: generate, save to DB, verify and consume.
// Import this in any controller that needs OTP — no copy-paste.

import crypto from 'crypto';
import db from '../config/db.js';

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

export const generateOTP = () => crypto.randomInt(100000, 999999).toString();

/**
 * Upsert an OTP record into the `otps` table.
 */
export const saveOTP = async (identifier, otp, purpose) => {
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);
  await db.execute(
    `INSERT INTO otps (identifier, otp_code, purpose, expires_at)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE otp_code = VALUES(otp_code), purpose = VALUES(purpose), expires_at = VALUES(expires_at)`,
    [identifier, otp, purpose, expiresAt]
  );
};

/**
 * Verify an OTP. Returns true and deletes the record on success, false otherwise.
 * Handles both wrong-code and expired cases in a single check.
 */
export const verifyAndConsumeOTP = async (identifier, otp, purpose) => {
  const [rows] = await db.execute(
    `SELECT otp_code, expires_at FROM otps
     WHERE identifier = ? AND purpose = ?
     ORDER BY created_at DESC LIMIT 1`,
    [identifier, purpose]
  );

  if (!rows.length) return false;

  const { otp_code, expires_at } = rows[0];
  const isValid = otp_code === otp && new Date(expires_at) > new Date();

  if (isValid) {
    await db.execute('DELETE FROM otps WHERE identifier = ? AND purpose = ?', [identifier, purpose]);
  }

  return isValid;
};