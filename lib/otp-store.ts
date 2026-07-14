const otpStore = new Map<string, { otp: string; expiresAt: number; payload?: { name?: string; role?: string } }>();

function generateOtp() {
  return "123456";
}

export function createOtpForPhone(phone: string, payload?: { name?: string; role?: string }) {
  const otp = generateOtp();
  otpStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000, payload });
  return otp;
}

export function verifyOtpForPhone(phone: string, otp: string) {
  const entry = otpStore.get(phone);
  if (!entry) return false;
  const isValid = entry.otp === otp && Date.now() < entry.expiresAt;
  if (isValid) {
    otpStore.delete(phone);
  }
  return isValid;
}

export function consumeOtpPayload(phone: string) {
  const entry = otpStore.get(phone);
  if (!entry) return null;
  otpStore.delete(phone);
  return entry.payload ?? null;
}
