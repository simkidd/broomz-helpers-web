import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/site/legal-document";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions for using Broomz Helpers (Broomz Empire Limited) online booking and product order services.",
};

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    paragraphs: [
      "These Terms of Service govern your use of the Broomz Helpers website, online service bookings, and cleaning product orders. Broomz Helpers is the trading name of Broomz Empire Limited, a company operating in the Federal Republic of Nigeria.",
      "Effective date: December 2026. By accessing our website or submitting a booking or product order, you agree to these terms.",
    ],
  },
  {
    id: "requests",
    title: "Service bookings and product orders",
    paragraphs: [
      "Submitting a service booking is a request for service. Our operations team reviews each request to confirm crew availability, scope of work, schedule, and applicable pricing.",
      "Product orders are handled separately from service bookings. Submitting a product order allows our team to verify stock availability, confirm final pricing and delivery logistics, and issue a payment link before dispatch.",
    ],
  },
  {
    id: "quotes-payments",
    title: "Quotes, payments, and refunds",
    paragraphs: [
      "Where a service requires inspection or a custom quotation, we will send the final quote and any required deposit for your review before requesting payment. Indicative catalogue prices are estimates only until confirmed.",
      "Online payments are processed in Nigerian Naira (₦) via Paystack. Depending on the service, you may be asked for a deposit up front with the balance due upon completion, or full payment prior to service delivery.",
      "You may cancel or reschedule an eligible booking online (using your booking reference and contact details, or from your account) subject to our minimum notice window. Approved refunds for cancelled bookings or overpayments are processed back to your original payment method via Paystack.",
    ],
  },
  {
    id: "your-details",
    title: "Your account and contact details",
    paragraphs: [
      "You agree to provide accurate contact, address, and service details so our team can reach you and complete the work without delay. Keep your account password confidential and notify us immediately if you suspect unauthorized access.",
      "You are responsible for activity performed under your account unless caused by a security failure on our part.",
    ],
  },
  {
    id: "your-responsibilities",
    title: "Site access and customer responsibilities",
    paragraphs: [
      "For on-site services (such as cleaning, fumigation, moving, or waste management), please ensure safe, timely access to the property and disclose any special instructions, fragile items, or safety hazards in advance.",
      "You agree not to misuse the website, attempt to access another user’s data, or submit false, abusive, or unlawful requests.",
    ],
  },
  {
    id: "website-content",
    title: "Intellectual property and third-party links",
    paragraphs: [
      "All Broomz Helpers branding, logos, text, and website design belong to Broomz Empire Limited and may not be copied or redistributed for commercial use without written permission.",
      "Our website may link to third-party platforms (such as Paystack, WhatsApp, or social media). Those services are governed by their own terms and privacy policies.",
    ],
  },
  {
    id: "liability-changes",
    title: "Service availability and updates",
    paragraphs: [
      "We strive to keep the website accurate and available at all times, though we may update service offerings, pricing, or site features without prior notice. Changes will not affect bookings or orders that have already been confirmed and paid for without discussing them with you first.",
      "Nothing in these terms limits any statutory consumer rights that cannot be excluded under Nigerian law.",
    ],
  },
  {
    id: "law-contact",
    title: "Governing law and contact",
    paragraphs: [
      "These Terms of Service are governed by the laws of the Federal Republic of Nigeria.",
      "If you have any questions about these terms or a booking, please reach us via our Contact page or call 09073158159 or 09032751456.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      summary="Terms and conditions for using Broomz Helpers online bookings, product orders, and payments."
      sections={sections}
    />
  );
}
