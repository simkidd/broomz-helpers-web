import type { Metadata } from "next";
import { FaInstagram, FaTiktok } from "react-icons/fa6";
import { Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";

import { PageHero } from "@/components/site/page-hero";
import { contactFrom, igUrl, ttUrl } from "@/components/site/contact";
import { serverGet, serverGetOrNull } from "@/lib/api/server";
import type { Category, PublicSettings } from "@/lib/api/types";
import { telHref } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Call Broomz Helpers, follow us on Instagram and TikTok, or send a service enquiry.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [cats, settings] = await Promise.all([
    serverGet<Category[]>("/service-categories").catch(() => [] as Category[]),
    serverGetOrNull<PublicSettings>("/settings/public"),
  ]);
  const c = contactFrom(settings);
  return (
    <>
      <PageHero
        tone="navy"
        eyebrow="Contact desk"
        title="Let’s talk about what you need."
        description="Call our team directly, reach us on social media, or send a service enquiry below."
      />
      <div className="container-x grid gap-0 py-10 lg:grid-cols-12 lg:py-14">
        <div className="border-2 border-line bg-navy p-6 text-white sm:p-8 lg:col-span-5 lg:border-r-0 lg:p-10">
          <h2 className="text-2xl !text-white">Direct channels</h2>
          <div className="mt-8 space-y-8">
          <div>
            <h2 className="text-lg text-white">Call us</h2>
            <ul className="mt-3 space-y-2">
              {c.phones.map((p) => (
                <li key={p}>
                  <a
                    href={telHref(p)}
                    className="inline-flex items-center gap-2 font-serif text-2xl font-semibold text-white/90 hover:text-gold"
                  >
                    <Phone className="size-5 text-gold" aria-hidden />
                    {p}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg text-white">Follow us</h2>
            <ul className="mt-3 space-y-2 text-white/85">
              <li>
                <a
                  href={igUrl(c.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram ${c.instagram}`}
                  className="inline-flex items-center gap-2 hover:text-gold"
                >
                  <FaInstagram className="size-4 text-gold" aria-hidden />
                  {c.instagram}
                </a>
              </li>
              <li>
                <a
                  href={ttUrl(c.tiktok)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`TikTok ${c.tiktok}`}
                  className="inline-flex items-center gap-2 hover:text-gold"
                >
                  <FaTiktok className="size-4 text-gold" aria-hidden />
                  {c.tiktok}
                </a>
              </li>
            </ul>
          </div>
          {(c.email || c.address) && (
            <div>
              <h2 className="text-lg">Find us</h2>
              <ul className="mt-3 space-y-1 text-white/85">
                {c.email && (
                  <li>
                    <a
                      href={`mailto:${c.email}`}
                      className="hover:text-gold"
                    >
                      {c.email}
                    </a>
                  </li>
                )}
                {c.address && <li>{c.address}</li>}
              </ul>
            </div>
          )}
        </div>
      </div>
      <div className="lg:col-span-7">
        <div className="border-2 border-line bg-white p-6 sm:p-10 lg:brutal-shadow">
          <h2 className="text-2xl">Send us an enquiry</h2>
          <p className="mb-6 mt-1 text-muted">
            Tell us a little about what you need and we will get back to you.
          </p>
          <EnquiryForm categories={cats} defaultCategorySlug={category} />
        </div>
      </div>
    </div>
    </>
  );
}
