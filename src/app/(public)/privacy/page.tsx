import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/site/legal-document";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description:
    "How Broomz Helpers (Broomz Empire Limited) collects, uses, and protects your personal information.",
};

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    paragraphs: [
      "Broomz Helpers is the trading name of Broomz Empire Limited, a Nigerian home and commercial services company. This Privacy Notice explains how we collect, use, store, and protect your personal information when you visit our website, create an account, submit an enquiry, book a service, or place a product order.",
      "Effective date: December 2026. For privacy enquiries or data requests, reach us via our Contact page or by phone on 09073158159 or 09032751456.",
    ],
  },
  {
    id: "information",
    title: "Information we collect",
    paragraphs: [
      "We collect only the information needed to deliver our services and operate your account, including:",
    ],
    bullets: [
      "Account and contact details: your full name, email address, phone number, and encrypted sign-in credentials.",
      "Service booking details: requested service, preferred date and time, service address, location notes, and job instructions.",
      "Product order details: selected items, quantities, delivery address, and delivery notes.",
      "Enquiries and communications: messages you send through our contact form, email, phone, or WhatsApp.",
      "Payment records: payment references, amounts in NGN, timestamps, and transaction status returned by Paystack (we never store full card numbers or bank PINs).",
    ],
  },
  {
    id: "use",
    title: "How we use your information",
    paragraphs: [
      "We use your information strictly for legitimate business and operational purposes:",
    ],
    bullets: [
      "Reviewing, quoting, scheduling, and fulfilling your service bookings and product orders.",
      "Assigning vetted field staff and coordinating on-site arrival or product delivery.",
      "Processing online payments and refunds through Paystack.",
      "Sending booking confirmations, payment receipts, schedule updates, and reminders via email or WhatsApp.",
      "Responding to customer enquiries, maintaining security, preventing fraud, and meeting Nigerian tax and accounting obligations.",
    ],
  },
  {
    id: "sharing",
    title: "When information is shared",
    paragraphs: [
      "We never sell or rent your personal data. Information is shared only with:",
    ],
    bullets: [
      "Assigned Broomz Helpers staff who need your contact, address, and job details to carry out your booking or delivery.",
      "Paystack, our payment processor, to securely initialize, verify, and refund online payments.",
      "Essential infrastructure providers (such as cloud hosting, file storage, and email/messaging delivery services) bound by confidentiality and security obligations.",
      "Law enforcement or regulatory authorities where required by Nigerian law or necessary to protect safety, rights, or property.",
    ],
  },
  {
    id: "payments",
    title: "Online payments",
    paragraphs: [
      "Online payments are processed securely by Paystack. When you proceed to checkout, Paystack collects and processes your card or bank details directly under its own privacy and security standards (PCI-DSS). Broomz Empire Limited receives only the payment reference, amount, status, and authorization metadata needed to confirm your booking or order.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    paragraphs: [
      "Our website uses essential HTTP cookies to keep you signed in securely, refresh your session, and protect against unauthorized access. We do not use third-party advertising trackers or sell browsing profiles.",
    ],
  },
  {
    id: "retention-security",
    title: "Data retention and security",
    paragraphs: [
      "We retain account, booking, order, and payment records for as long as your account is active or as required for operational, warranty, tax, and accounting purposes under Nigerian law.",
      "Passwords are protected using strong cryptographic hashing, sessions use signed tokens, and all data in transit is encrypted over HTTPS. While no online system can guarantee absolute security, we apply industry-standard safeguards to protect your information.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights under Nigerian law",
    paragraphs: [
      "In accordance with the Nigeria Data Protection Act (NDPA), you have the right to request access to the personal information we hold about you, ask for inaccurate details to be corrected, request deletion of your account where no legal retention obligation applies, or withdraw consent for optional communications.",
      "To exercise any of these rights, please contact us through our Contact page or call 09073158159.",
    ],
  },
  {
    id: "changes",
    title: "Updates to this notice",
    paragraphs: [
      "We may update this Privacy Notice from time to time to reflect changes in our services or legal requirements. Any updates will be published on this page with an updated effective date.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Notice"
      summary="How Broomz Helpers (Broomz Empire Limited) collects, uses, and protects your personal information."
      sections={sections}
    />
  );
}
