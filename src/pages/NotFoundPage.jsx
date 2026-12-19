import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
      <h1 className="font-display text-6xl uppercase text-cream sm:text-7xl">Page not found</h1>
      <p className="mt-4 max-w-md text-lg font-semibold text-brand-yellow">
        That page does not exist, but the menu does.
      </p>
      <Button href="/menu" variant="light" size="lg" className="mt-8">
        See the menu
      </Button>
    </section>
  );
}