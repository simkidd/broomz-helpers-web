import type { Metadata } from "next";
import { Button } from "@/components/ui";
import { serverGet } from "@/lib/api/server";
import type { Category } from "@/lib/api/types";
import { BRAND } from "@/lib/env";

export const metadata: Metadata = {
  title: "About",
  description: "Broomz Empire Limited is a Nigerian multi-service business.",
};

export default async function AboutPage() {
  const cats = await serverGet<Category[]>("/service-categories").catch(
    () => [],
  );
  return (
    <>
      <section className="border-b-2 border-line bg-navy text-white">
        <div className="container-x grid lg:grid-cols-12">
          <div className="py-12 lg:col-span-8 lg:border-r-2 lg:border-line lg:py-16 lg:pr-12">
            <p className="text-sm font-black">About Broomz</p>
            <h1 className="mt-5 max-w-[500px] text-6xl leading-[0.88] !text-white sm:text-7xl">
              Professional. Reliable. Trusted.
            </h1>
          </div>
          <div className="flex items-end border-t-2 border-line py-8 lg:col-span-4 lg:border-t-0 lg:py-16 lg:pl-10">
            <p className="text-xl leading-relaxed">
              {BRAND.business}, trading as {BRAND.name}, makes homes, offices
              and everyday work run more smoothly.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x grid lg:grid-cols-12">
        <div className="border-b-2 border-line py-12 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:py-16 lg:pr-10">
          <p className="text-sm font-black">Our working model</p>
          <h2 className="mt-4 text-4xl leading-tight">
            One process, from request to completion.
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:col-span-7">
          {[
            [
              "01",
              "Describe",
              "Tell us what needs to happen and add the details that matter.",
            ],
            [
              "02",
              "Schedule",
              "Choose a real available slot or request a quotation.",
            ],
            [
              "03",
              "Confirm",
              "We agree scope, timing and price before work proceeds.",
            ],
            ["04", "Follow", "Track the booking through completion."],
          ].map(([number, title, text]) => (
            <article
              key={title}
              className="min-h-52 border-b-2 border-line p-6 sm:[&:nth-child(odd)]:border-r-2"
            >
              <span className="text-sm font-black">{number}</span>
              <h3 className="mt-12 text-2xl">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y-2 border-line bg-gold">
        <div className="container-x grid lg:grid-cols-12">
          <h2 className="py-10 text-4xl sm:text-5xl lg:col-span-4 lg:border-r-2 lg:border-line lg:pr-8">
            Service areas
          </h2>
          <ul className="grid sm:grid-cols-2 lg:col-span-8">
            {cats.map((category, index) => (
              <li
                key={category.id}
                className="flex items-center gap-4 border-t-2 border-line px-6 py-5 text-lg font-bold first:border-t-0 sm:[&:nth-child(odd)]:border-r-2 lg:first:border-t-0"
              >
                <span className="text-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {category.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x flex flex-col items-start justify-between gap-6 py-14 md:flex-row md:items-end">
        <h2 className="max-w-xl text-4xl sm:text-5xl">
          Need a team on the job?
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button href="/booking" variant="gold" size="lg">
            Book a service
          </Button>
          <Button href="/contact" variant="outline" size="lg">
            Contact us
          </Button>
        </div>
      </section>
    </>
  );
}
