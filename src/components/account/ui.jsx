export const card = 'rounded-2xl border border-cocoa/10 bg-white p-4 shadow-sm sm:p-5';
export const link = 'rounded font-bold text-brand-red underline-offset-4 hover:underline disabled:opacity-50';
export const heading = 'font-display text-2xl uppercase text-brand-red';

export const Skeleton = () => (
  <div role="status" aria-label="Loading" className="space-y-3">
    {[0, 1].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-cocoa/10 motion-reduce:animate-none" />)}
  </div>
);
