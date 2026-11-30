export interface Article {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  publishedAt: string;
  status: "published" | "draft";
  tags: string[];
}

/**
 * Editorial fallback used only when Supabase is not configured.
 * Production articles are served from the `articles` table.
 */
export const SEED_ARTICLES: Article[] = [
  {
    id: "seed-1",
    title: "Preparing your farm for the next planting season",
    slug: "preparing-your-farm-for-planting-season",
    excerpt:
      "A practical checklist for soil preparation, spacing and seedling hardening before the rains arrive.",
    coverImage: "/agricultural-field.jpg",
    author: "Reda Agronomy Team",
    publishedAt: "2026-02-18T09:00:00.000Z",
    status: "published",
    tags: ["Agronomy", "Planning"],
    content:
      "<h2>Start with the soil</h2><p>Healthy seedlings only thrive when the planting hole is ready. Clear perennial weeds, dig pits at least 60 cm wide and 45 cm deep, and backfill with a mixture of topsoil and well-rotted manure. Avoid planting into waterlogged ground.</p><h2>Harden off before transplanting</h2><p>Move hardened seedlings gradually into open conditions over 7 to 10 days. This reduces transplant shock and improves survival rates, especially for grafted fruit trees.</p><h2>Spacing matters</h2><p>Follow the spacing guidance for each variety. Overcrowding reduces airflow and increases disease pressure. Ask our team for a spacing plan tailored to your soil and rainfall.</p>",
  },
  {
    id: "seed-2",
    title: "Caring for grafted avocado seedlings in their first year",
    slug: "caring-for-grafted-avocado-seedlings",
    excerpt:
      "Watering, mulching and nutrition guidance for Hass, Fuerte and Pixies avocado seedlings.",
    coverImage: "/agrovet.jpeg",
    author: "Reda Agronomy Team",
    publishedAt: "2026-02-10T09:00:00.000Z",
    status: "published",
    tags: ["Fruit trees", "Care guide"],
    content:
      "<h2>Water deeply, not often</h2><p>Young avocado trees need consistent moisture but dislike standing water. Water deeply twice a week in dry weather and reduce frequency once the rains begin.</p><h2>Mulch to protect roots</h2><p>Apply a thick layer of organic mulch around the base, keeping it clear of the graft union. Mulch conserves moisture and suppresses weeds.</p><h2>Watch the graft</h2><p>Inspect the graft union regularly. Remove any shoots growing below it, as these come from the rootstock and will not produce true-to-type fruit.</p>",
  },
  {
    id: "seed-3",
    title: "Choosing indigenous trees for reforestation projects",
    slug: "choosing-indigenous-trees-for-reforestation",
    excerpt:
      "Cypress, eucalyptus and other indigenous species suited to Kenyan highland and semi-arid sites.",
    coverImage: "/sunny-meadow-landscape.jpg",
    author: "Reda Nursery Team",
    publishedAt: "2026-01-28T09:00:00.000Z",
    status: "published",
    tags: ["Indigenous trees", "Reforestation"],
    content:
      "<h2>Match the species to the site</h2><p>Indigenous trees perform best when matched to local rainfall, altitude and soil type. Cypress suits cooler highland sites, while eucalyptus is tolerant of a wide range of conditions.</p><h2>Plan for the long term</h2><p>Reforestation is a multi-year commitment. Plan access routes, fire breaks and maintenance schedules before planting begins.</p><h2>Buy from a trusted nursery</h2><p>Ask for disease-free, hardened seedlings with a healthy root system. Our team can advise on quantities and collection schedules for your project.</p>",
  },
];

export function getSeedArticles(): Article[] {
  return SEED_ARTICLES;
}