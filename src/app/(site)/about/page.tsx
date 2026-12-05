import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = {
  title: "About",
  description: "Scene Choice is a workplace writing desk at Clay Court for choosing which sentence serves a stated aim.",
};

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">About</p>
      <h1>A desk for one aim and two lines</h1>
      <p>
        {brand.companyName} lives at the {brand.deskName}. A writer puts an aim on the slate column and two ordinary
        workplace sentences on the clay column. One of those sentences does the aim. The other is a normal office
        sentence that does not. The stored key is the letter A or the letter B.
      </p>
      <p>
        A learner reads the aim, reads both lines, and picks one. The pick is stored as A or B. The AIM_FILE job
        compares that pick with the key. It files &quot;That line matches the aim.&quot; or &quot;The other line matches
        the aim.&quot; Those are the only two filing sentences.
      </p>
      <p>
        People use the desk before a handover, a client call, or a short written update. The work is choosing a
        sentence that asks for a deadline, offers to cover a desk, or confirms that notes will go out. {brand.companyName}{" "}
        is a writing desk. It is not a clinic and it does not provide therapy.
      </p>
      <p>
        Accounts are ADMIN, STAFF, and USER. Staff can add scenes and run the job. Staff cannot edit roles and cannot
        delete accounts. Those actions stay on the admin server actions, which refuse a staff request.
      </p>
    </main>
  );
}
