export const metadata = {
  title: "Legal",
  description: "Privacy policy, terms of service and delivery information for Reda Supplies.",
};

const sections = [
  {
    id: "privacy",
    heading: "Privacy policy",
    body: [
      "Reda Supplies collects only the information you choose to share when you submit an enquiry or quote request: your name, phone number, optional email, location and the details of your request. We use this information to respond to your enquiry, prepare quotes and arrange delivery.",
      "We do not sell your personal information. Enquiry data is stored securely in our Supabase database with row-level security enabled, and is accessible only to authorised staff.",
      "If you install the Reda Supplies app, the app may cache public product and article content on your device for offline reading. Private enquiry data is never cached by the app. Any draft you explicitly choose to save is stored only in your browser on your device and is deleted after successful submission.",
      "To request access to, correction of, or deletion of your personal information, email info@redasupplies.co.ke.",
    ],
  },
  {
    id: "terms",
    heading: "Terms of service",
    body: [
      "By using this website and the Reda Supplies app you agree to use them lawfully and not to submit false, misleading or automated enquiries.",
      "Product descriptions, availability and prices are provided in good faith and may change without notice. A quote is valid for the period stated in the quote and is subject to stock availability at the time of order.",
      "Seedlings are living plants. Survival depends on planting practice, soil, weather and aftercare. Our agronomy guidance is provided in good faith but does not replace professional advice for your specific site.",
      "Content on this site, including the Reda Supplies name and logo, may not be reproduced without written permission.",
    ],
  },
  {
    id: "delivery",
    heading: "Delivery & returns",
    body: [
      "We deliver seedlings nationwide across all 47 counties of Kenya. Delivery costs and timelines are confirmed in your quote and depend on your location and order size.",
      "Orders are packed to arrive healthy. Please inspect your seedlings on arrival and contact us within 24 hours if anything is damaged or incorrect, with photographs, so we can resolve it quickly.",
      "Collection from our Makutano-Rukanga nursery is available by appointment. Please call +254 768 341 575 before travelling so we can have your order ready.",
      "Because seedlings are perishable living material, returns are assessed case by case. Contact us before returning anything.",
    ],
  },
];

export default function LegalPage() {
  return (
    <div className="flex flex-col flex-1">
      <section className="border-b border-border/70 bg-gradient-earth">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-reda-growth">Legal</p>
          <h1 className="text-fluid-section mt-1.5 font-bold tracking-tight">Policies &amp; information</h1>
        </div>
      </section>

      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6 lg:px-8">
          {sections.map((section) => (
            <article key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="section-heading text-2xl font-bold">{section.heading}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
          <p className="border-t border-border/70 pt-6 text-xs text-muted-foreground">
            Last updated: 2026. Questions? Email info@redasupplies.co.ke.
          </p>
        </div>
      </section>
    </div>
  );
}