import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Pocket, Reading room, and Archive plans for Note Split. Payment is arranged outside the app.",
};

export default async function PricingPage() {
  const plans = await prisma.plan.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
  return (
    <section className="section wrap">
      <p className="kicker">Pricing</p>
      <h1>Pay outside the desk, if you pay at all.</h1>
      <p className="lede">Note Split does not run a checkout. The labels below are the arrangement a reading room makes elsewhere. The software itself files block counts.</p>
      <div className="grid-3" style={{ marginTop: "1.3rem" }}>
        {plans.map((plan) => (
          <article key={plan.id} className="card">
            <p className="kicker">{plan.audience}</p>
            <h2>{plan.name}</h2>
            <p style={{ margin: "0.4rem 0", fontWeight: 750 }}>{plan.priceLabel}</p>
            <p className="muted">{plan.detail}</p>
            <ul>
              {plan.features.split("\n").map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
