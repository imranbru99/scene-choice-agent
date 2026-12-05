import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { prisma } from "@/lib/db";
import { deletePlan, savePlan } from "@/server/content-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Listed prices" };

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Prices</p>
      <h1>Listed prices</h1>
      <p>These numbers appear on the public pricing page. There is no checkout.</p>
      <Banner saved={query.saved} />
      {query.error ? <p className="alert">Enter a name, a price, and a short description.</p> : null}
      {plans.map((plan) => (
        <form className="paper stack-form" action={savePlan} key={plan.id}>
          <input type="hidden" name="id" value={plan.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={plan.name} required />
          </label>
          <label className="field">
            <span>Price</span>
            <input name="price" defaultValue={plan.price} required />
          </label>
          <label className="field">
            <span>Period</span>
            <input name="period" defaultValue={plan.period} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea name="description" defaultValue={plan.description} required />
          </label>
          <label className="field">
            <span>Features, one per line</span>
            <textarea name="features" defaultValue={plan.features} />
          </label>
          <label className="field">
            <span>Sort</span>
            <input name="sortOrder" type="number" defaultValue={plan.sortOrder} />
          </label>
          <label className="check">
            <input type="checkbox" name="highlighted" defaultChecked={plan.highlighted} />
            <span>Highlighted</span>
          </label>
          <button className="btn" type="submit">
            Save price
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form action={deletePlan} key={`del-${plan.id}`}>
          <input type="hidden" name="id" value={plan.id} />
          <button className="btn btn-danger" type="submit">
            Remove {plan.name}
          </button>
        </form>
      ))}
      <h2>Add a listed price</h2>
      <form className="paper stack-form" action={savePlan}>
        <label className="field">
          <span>Name</span>
          <input name="name" required />
        </label>
        <label className="field">
          <span>Price</span>
          <input name="price" required placeholder="$0" />
        </label>
        <label className="field">
          <span>Period</span>
          <input name="period" placeholder="per month" />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea name="description" required />
        </label>
        <label className="field">
          <span>Features, one per line</span>
          <textarea name="features" />
        </label>
        <label className="field">
          <span>Sort</span>
          <input name="sortOrder" type="number" defaultValue={plans.length + 1} />
        </label>
        <button className="btn" type="submit">
          Add price
        </button>
      </form>
    </main>
  );
}
