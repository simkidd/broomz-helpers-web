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
    "group fixed bottom-5 right-5 z-30 flex items-center rounded-none border-2 border-navy brutal-shadow-sm p-3 text-sm font-black transition-all duration-150 hover:-translate-x-px hover:-translate-y-px";
  const labelClass =
    "hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 sm:inline-block sm:group-hover:ml-2 sm:group-hover:max-w-36 sm:group-hover:opacity-100 sm:group-focus-visible:ml-2 sm:group-focus-visible:max-w-36 sm:group-focus-visible:opacity-100";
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
        <MessageCircle className="size-5 shrink-0" aria-hidden />
        <span className={labelClass}>WhatsApp us</span>
      </a>
    );
  }
  return (
    <a
      href={telHref(phone)}
      className={`${base} bg-gold text-navy`}
      aria-label={`Call us on ${phone}`}
    >
      <Phone className="size-5 shrink-0" aria-hidden />
      <span className={labelClass}>Call us</span>
    </a>
  );
}
