import { supabase } from '../lib/supabase';

export async function fetchReviews() {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, name, review, rating, created_at')
    .order('created_at', { ascending: false })
    .limit(30);

  if (error) throw error;
  return data;
}

export async function submitReview({ name, review, rating, website }) {
  const { data, error } = await supabase.functions.invoke('submit-review', {
    body: { name, review, rating, website },
  });

  if (error) {
    // Show the function's own message, such as the 24-hour limit
    const body = await error.context?.json?.().catch(() => null);
    const failure = new Error(body?.error ?? 'Could not send your review. Please try again.');
    failure.status = error.context?.status;
    throw failure;
  }

  return data.review;
}