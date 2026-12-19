import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/components/site/legal-document";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Draft terms for using Broomz Helpers online services.",
};

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    paragraphs: [
      "These draft terms cover use of the Broomz Helpers website and its online service-booking and product-request features. Broomz Helpers is the trading name of Broomz Empire Limited.",
      "Effective date: [insert approved effective date]. Replace bracketed text and have these terms reviewed before publication.",
    ],
  },
  {
    id: "requests",
    title: "Bookings and product requests",
    paragraphs: [
      "Submitting a service booking is a request, not a confirmed appointment. We will review the details and confirm availability, scope, timing, and any applicable price with you.",
      "Product requests are separate from service bookings. Submitting a product request is not a purchase and does not take payment. We will confirm availability, final pricing, delivery details, and next steps before proceeding.",
    ],
  },
  {
    id: "quotes-payments",
    title: "Quotes and payments",
    paragraphs: [
      "Where a service requires a quote, the final price and any deposit or payment due will be provided for your review before payment is requested. Do not treat an indicative catalogue price as a final quote.",
      "If you choose to pay online, payment is handled through the payment option presented at checkout and may also be subject to that provider’s terms.",
      "Cancellation, rescheduling, refund, and any applicable fee rules: [insert the approved policy before publication].",
    ],
  },
  {
    id: "your-details",
    title: "Your details and account",
    paragraphs: [
      "Please provide accurate contact, service, and delivery information and update us if it changes. Keep your account sign-in details private and contact us if you believe someone else has accessed your account.",
      "You are responsible for activity carried out through your account, except where applicable law provides otherwise.",
    ],
  },
  {
    id: "your-responsibilities",
    title: "Your responsibilities",
    paragraphs: [
      "Use the website lawfully and provide the information needed to understand your request. Tell us in advance about access requirements or other relevant details that may affect the requested work.",
      "Do not interfere with the website, attempt to access another person’s account, or submit content that is unlawful or misleading.",
    ],
  },
  {
    id: "website-content",
    title: "Website content and links",
    paragraphs: [
      "Website text, design, and materials are provided for information about Broomz Helpers and its services. Do not reproduce or use them in a way that infringes applicable rights.",
      "The website may link to third-party services. We do not control those services, and their own terms and privacy notices apply.",
    ],
  },
  {
    id: "availability",
    title: "Availability and changes",
    paragraphs: [
      "We may update website content, service descriptions, or online features. A change to a submitted request will be discussed with you where it affects the scope, schedule, or price.",
      "Nothing in these draft terms is intended to limit rights that cannot be limited under applicable law.",
    ],
  },
  {
    id: "law-contact",
    title: "Governing law and contact",
    paragraphs: [
      "Governing law and dispute-resolution details: [confirm the applicable jurisdiction and approved process before publication].",
      "For questions about these terms, contact Broomz Helpers through the contact page or at [insert approved business contact email].",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      summary="The terms for using our website, requesting a service, and asking for cleaning products."
      sections={sections}
    />
  );
}
