import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Keyboard use, contrast, the skip link, labels, and the dark and light themes on Scene Choice.",
};

export default function AccessibilityPage() {
  return (
    <main id="main" className="wrap page prose">
      <p className="kicker">Accessibility</p>
      <h1>Using the two columns</h1>
      <p>The page starts with a skip link to the main content. Navigation, forms, and the pick buttons are reachable from the keyboard. Focus is shown with an outline.</p>
      <p>The slate column uses light text on a dark slate ground. The clay column uses dark text on clay in the light theme, and light text on a deeper clay in the dark theme. The theme toggle is in the header and stores your choice locally.</p>
      <p>On a narrow screen the columns stack, slate first and clay second, so the aim is read before the two lines. Tables scroll sideways instead of squeezing the sentences.</p>
      <p>Form fields have visible labels. Errors are written next to the form. The practice view does not rely on color alone: each line is marked A or B in text.</p>
      <p>If a page is hard to use, write through the contact form and name the screen, the theme, and what you were trying to do.</p>
    </main>
  );
}
