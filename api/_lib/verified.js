// The Supabase user behind a token, or null if Supabase doesn't accept it.
export async function verifiedLogin(token) {
  if (!token) return null;
  const response = await fetch(`${process.env.VITE_SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(5000),
  });
  return response.ok ? response.json() : null;
}

// True if this token belongs to someone who verified this number.
export async function isVerified(token, phone) {
  const user = await verifiedLogin(token);
  return Boolean(user) && `+${user.phone}` === phone;
}
