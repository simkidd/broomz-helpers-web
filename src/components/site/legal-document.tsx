import Link from "next/link";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export function LegalDocument({
  title,
  summary,
  sections,
}: {
  title: string;
  summary: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <section className="border-b-2 border-line bg-gold">
        <div className="container-x py-12 lg:py-16">
          <p className="text-sm font-bold">Draft for review</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-tight sm:text-6xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg">{summary}</p>
        </div>
      </section>
      <div className="container-x grid gap-10 py-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:py-14">
        <aside className="self-start border-2 border-line bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-lg">On this page</h2>
          <nav aria-label={`${title} sections`} className="mt-3">
            <ul className="space-y-2 text-sm">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-muted underline decoration-line/40 underline-offset-2 hover:text-gold-dark"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <article className="min-w-0 max-w-3xl">
          <p className="mb-10 border-l-4 border-gold bg-white p-4 text-sm text-muted">
            This is an editable draft, not a final legal policy. Replace the
            bracketed items and have the text reviewed before publishing.
          </p>
          <div className="space-y-10">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="scroll-mt-28 border-b border-line/20 pb-8 last:border-0"
              >
                <p className="text-sm font-bold text-gold-dark">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2
                  id={`${section.id}-heading`}
                  className="mt-2 text-2xl sm:text-3xl"
                >
                  {section.title}
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed text-muted">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-2 pl-6">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted">
            Questions?{" "}
            <Link
              href="/contact"
              className="font-semibold text-navy underline underline-offset-2 hover:text-gold-dark"
            >
              Contact Broomz Helpers
            </Link>
            .
          </p>
        </article>
      </div>
    </>
  );
}
