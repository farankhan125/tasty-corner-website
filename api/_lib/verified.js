// True if this Supabase token belongs to someone who verified this number.
export async function isVerified(token, phone) {
  if (!token) return false;
  const response = await fetch(`${process.env.VITE_SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(5000),
  });
  return response.ok && `+${(await response.json()).phone}` === phone;
}
