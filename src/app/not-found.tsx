import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen items-center justify-center bg-paper p-6 text-center">
      <div><p className="eyebrow">Error 404</p><h1 className="mt-2 text-4xl">We couldn’t find that page</h1><p className="mt-3 text-muted">The page may have moved, or the address may be mistyped.</p>
        <div className="mt-6 flex justify-center gap-3"><Button href="/" variant="gold">Go to the homepage</Button><Button href="/services" variant="outline">View services</Button></div></div>
    </main>
  );
}
