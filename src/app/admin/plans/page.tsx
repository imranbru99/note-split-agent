import { prisma } from "@/lib/prisma";
import { Flash } from "@/components/flash";
import { updatePlan } from "@/server/content-actions";

export default async function PlansPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const plans = await prisma.plan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Plans</p>
        <h1>Labels only. No checkout.</h1>
      </div>
      <Flash notice={query.notice} error={query.error} />
      {plans.map((plan) => (
        <form key={plan.id} className="card form-card" action={updatePlan}>
          <input type="hidden" name="id" value={plan.id} />
          <label>Name<input name="name" required defaultValue={plan.name} /></label>
          <label>Price label<input name="priceLabel" required defaultValue={plan.priceLabel} /></label>
          <label>Audience<input name="audience" required defaultValue={plan.audience} /></label>
          <label>Detail<textarea name="detail" required defaultValue={plan.detail} /></label>
          <label>Features, one per line<textarea name="features" required defaultValue={plan.features} /></label>
          <label className="check">
            <input type="checkbox" name="active" defaultChecked={plan.active} />
            <span>Show on the pricing page</span>
          </label>
          <button className="btn" type="submit">Save plan</button>
        </form>
      ))}
    </section>
  );
}
