import Link from "next/link";
import { FaInstagram, FaTiktok } from "react-icons/fa6";
import { EmpireLogo, type NavCategory } from "./header";
import { igUrl, ttUrl } from "./contact";
import { BRAND } from "@/lib/env";
import { telHref } from "@/lib/format";

interface Contact {
  phones: string[];
  instagram: string;
  tiktok: string;
  email: string | null;
  address: string | null;
}

export function SiteFooter({
  categories,
  contact,
}: {
  categories: NavCategory[];
  contact: Contact;
}) {
  return (
    <footer className="border-t-2 border-line bg-navy text-white/80 relative">
      <div className="container-x grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <EmpireLogo className="w-28! sm:w-32!" />
          <p className="mt-4 font-serif text-lg text-white">{BRAND.tagline}</p>
          <p className="mt-3 text-sm text-white/60">
            Broomz Empire Limited — a Nigerian multi-service business.
          </p>
        </div>
        <nav aria-label="Services" className="md:col-span-3">
          <p className="eyebrow !text-gold">Services</p>
          <ul className="mt-4 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/services/${c.slug}`} className="hover:text-gold">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Company" className="md:col-span-2">
          <p className="eyebrow !text-gold">Company</p>
          <ul className="mt-4 space-y-2 text-sm">
            {[
              ["/about", "About"],
              ["/gallery", "Gallery"],
              ["/booking", "Book a service"],
              ["/products", "Shop"],
              ["/contact", "Contact"],
            ].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="hover:text-gold">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-3">
          <p className="eyebrow !text-gold">Get in touch</p>
          <ul className="mt-4 space-y-2 text-sm">
            {contact.phones.map((p) => (
              <li key={p}>
                <a href={telHref(p)} className="hover:text-gold">
                  {p}
                </a>
              </li>
            ))}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="hover:text-gold">
                  {contact.email}
                </a>
              </li>
            )}
            {contact.address && <li>{contact.address}</li>}
            <li>
              <a
                href={igUrl(contact.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${contact.instagram}`}
                className="inline-flex items-center gap-2 hover:text-gold"
              >
                <FaInstagram className="size-4" aria-hidden />
                {contact.instagram}
              </a>
            </li>
            <li>
              <a
                href={ttUrl(contact.tiktok)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`TikTok ${contact.tiktok}`}
                className="inline-flex items-center gap-2 hover:text-gold"
              >
                <FaTiktok className="size-4" aria-hidden />
                {contact.tiktok}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <p>
              © {new Date().getFullYear()} {BRAND.business}. All rights
              reserved.
            </p>
            <nav aria-label="Legal" className="flex gap-4">
              <Link href="/terms" className="hover:text-gold">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-gold">
                Privacy
              </Link>
            </nav>
          </div>
          <p>
            Designed and developed by{" "}
            <a
              href="https://ionidev.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-white hover:text-gold"
            >
              ionidev
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
