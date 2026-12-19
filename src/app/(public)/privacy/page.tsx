import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/site/legal-document";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "Draft privacy notice for Broomz Helpers customers.",
};

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    paragraphs: [
      "Broomz Helpers is the trading name of Broomz Empire Limited. This draft explains how information may be handled when you use our website, create an account, contact us, or submit a service or product request.",
      "Effective date: [insert approved effective date]. Privacy contact: [insert approved privacy contact email].",
    ],
  },
  {
    id: "information",
    title: "Information we may collect",
    paragraphs: [
      "Depending on how you use the website, we may receive information you provide directly, such as:",
    ],
    bullets: [
      "Account and contact details, including your name, email address, and phone number.",
      "Service booking details, including requested service, schedule, address, and instructions.",
      "Product-request details, including requested items, quantities, and delivery information.",
      "Enquiry messages and any information you choose to include in them.",
      "Payment references and transaction status returned by the payment provider, where you use online payment.",
    ],
  },
  {
    id: "use",
    title: "How we may use information",
    paragraphs: [
      "We may use information to respond to enquiries, manage accounts, review and fulfil booking or product requests, confirm availability and pricing, arrange payment or delivery, provide updates, protect the website, and meet legal or accounting obligations.",
      "Confirm any additional uses, such as analytics or marketing, before adding them to this notice.",
    ],
  },
  {
    id: "sharing",
    title: "When information may be shared",
    paragraphs: [
      "Information may be shared with staff and service providers who need it to operate the website or handle your request. This may include providers used for hosting, payment processing, email, messaging, or delivery coordination.",
      "Add the names of relevant providers, their roles, and any international-transfer details after confirming the current configuration: [insert verified provider and transfer information].",
      "We may also disclose information where required by law or where necessary to protect people, rights, or the security of our services.",
    ],
  },
  {
    id: "payments",
    title: "Payments",
    paragraphs: [
      "Online payments may be handled by a third-party payment provider. Review the provider’s privacy notice for its handling of payment information. Confirm what payment details Broomz Empire Limited receives or retains before publication.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and device storage",
    paragraphs: [
      "The website may use essential cookies or browser storage to support sign-in, security, and website functionality. Confirm the exact cookies, storage items, purposes, and durations used by the deployed site: [insert verified cookie and storage details].",
    ],
  },
  {
    id: "retention-security",
    title: "Retention and security",
    paragraphs: [
      "We keep information for as long as needed for the purposes described in this notice, subject to legal, accounting, and operational requirements. Add the approved retention periods or criteria here: [insert retention schedule].",
      "Reasonable safeguards are used to protect information, but no online service can guarantee absolute security.",
    ],
  },
  {
    id: "your-choices",
    title: "Your choices and requests",
    paragraphs: [
      "Depending on the laws that apply, you may be able to request access to, correction of, or deletion of personal information, or object to certain uses. Contact us using [insert approved privacy contact email] to make a request.",
      "Add the applicable privacy rights, response process, and supervisory authority details after legal review: [insert jurisdiction-specific information].",
    ],
  },
  {
    id: "changes",
    title: "Changes to this notice",
    paragraphs: [
      "We may update this notice when our practices or legal requirements change. The effective date at the top of the published notice should be updated when a new version is approved.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Notice"
      summary="A draft overview of information used when you visit, contact us, or request our services."
      sections={sections}
    />
  );
}
