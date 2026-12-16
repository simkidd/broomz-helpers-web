"use client";

import { MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { telHref, waHref } from "@/lib/format";
import { WHATSAPP_ENV } from "@/lib/env";

/**
 * Floating WhatsApp click-to-chat button. It only appears as WhatsApp when a number has been CONFIRMED as
 * WhatsApp-enabled (business settings or NEXT_PUBLIC_WHATSAPP_NUMBER). Otherwise it is a plain "Call us"
 * button using the business's real phone number — a WhatsApp number is never guessed.
 */
export function FloatingContact({
  whatsapp,
  phone,
}: {
  whatsapp: string | null;
  phone: string;
}) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const number = whatsapp ?? WHATSAPP_ENV;
  const base =
    "fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-none border-2 border-navy brutal-shadow-sm px-4 py-3 text-sm font-black transition-[transform] duration-150 hover:-translate-x-px hover:-translate-y-px";
  if (number) {
    return (
      <a
        href={waHref(
          number,
          "Hello Broomz Helpers, I would like to make an enquiry about your services.",
        )}
        target="_blank"
        rel="noopener noreferrer"
        className={`${base} bg-[#1f9d55] text-white`}
        aria-label="Chat with us on WhatsApp"
      >
        <MessageCircle className="size-5" aria-hidden />
        <span className="hidden sm:inline">WhatsApp us</span>
      </a>
    );
  }
  return (
    <a
      href={telHref(phone)}
      className={`${base} bg-gold text-navy`}
      aria-label={`Call us on ${phone}`}
    >
      <Phone className="size-5" aria-hidden />
      <span className="hidden sm:inline">Call us</span>
    </a>
  );
}
