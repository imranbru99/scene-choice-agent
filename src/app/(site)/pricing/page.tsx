import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Listed prices for a Scene Choice desk. This site does not take payment or open a checkout.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Pricing</p>
      <h1>Listed prices, no checkout</h1>
      <p className="lede">
        These figures are planning numbers for the Clay Court desk. Scene Choice does not charge a card, open a basket, or talk to a payment service.
      </p>
      <div className="grid-3">
        {plans.map((plan) => (
          <article className="paper price" key={plan.id}>
            <h2>{plan.name}</h2>
            <p className="cost">
              {plan.price} <span className="muted">{plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("\n").filter(Boolean).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        To talk about a floor install, use the <Link href="/contact">contact form</Link>. The message stays in the admin inbox on this machine.
      </p>
    </main>
  );
}
