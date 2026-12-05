import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { ContactForm } from "@/components/forms";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Clay Court desk. Messages stay on this install. No email is sent.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const query = await searchParams;
  const brand = await publicBrand();
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Contact</p>
      <h1>Write to {brand.deskName}</h1>
      <p className="lede">
        The form stores a message for an admin to read. Scene Choice does not send email. The desk address on file is {brand.supportEmail}.
      </p>
      <Banner saved={query.saved} />
      {query.saved ? <p>The message is in the admin inbox.</p> : <ContactForm />}
      <section className="prose">
        <h2>Publisher</h2>
        <p>Imran Ahmed</p>
        <p>
          Email: <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
        </p>
        <p>
          GitHub: <a href="https://github.com/imranbru99">https://github.com/imranbru99</a>
        </p>
      </section>
    </main>
  );
}
