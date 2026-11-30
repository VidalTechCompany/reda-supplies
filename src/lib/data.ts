export type SeedlingCategory =
  | "fruit-trees"
  | "ornamental-trees"
  | "indigenous-trees"
  | "hedge-plants"
  | "indoor-plants"
  | "herbs"
  | "vegetable-seedlings"
  | "flower-seedlings";

export interface Seedling {
  id: string;
  name: string;
  slug: string;
  category: SeedlingCategory;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  description: string;
  shortDescription: string;
  image: string;
  images: string[];
  height: string; // e.g. "30-45 cm"
  potSize: string; // e.g. "6 inch"
  stockQuantity: number;
  inStock: boolean;
  featured: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  careLevel: "easy" | "moderate" | "advanced";
  sunlight: string; // e.g. "Full sun"
  watering: string; // e.g. "Twice weekly"
  /** Optional purchasable variants (e.g. pot sizes). Empty = single variant. */
  variants?: string[];
  /** Measurement unit shown in the cart, e.g. "seedling", "tray", "sucker". */
  unit?: string;
  /** Minimum order quantity enforced client- and server-side. Defaults to 1. */
  minOrderQty?: number;
  createdAt: string;
}

export interface CartItem {
  seedling: Seedling;
  quantity: number;
}

/** A single cart line identified by product + variant. */
export interface CartLine {
  /** Product id. */
  id: string;
  slug: string;
  name: string;
  /** Variant label; "Standard" when the product has no variants. */
  variant: string;
  /** Measurement unit, e.g. "seedling". */
  unit: string;
  /** Last known unit price — display only. The server re-queries authoritative prices. */
  price: number;
  image: string;
  quantity: number;
  minOrderQty: number;
  /** Last known availability — display only. Re-validated server-side. */
  inStock: boolean;
  /** Set when the product is missing/unpublished/out of stock at last check. */
  unavailableReason?: "unpublished" | "out-of-stock" | "insufficient-stock";
}

export const DEFAULT_UNIT = "seedling";
export const DEFAULT_MIN_ORDER_QTY = 1;
export const STANDARD_VARIANT = "Standard";

export const CATEGORIES: { value: SeedlingCategory; label: string }[] = [
  { value: "fruit-trees", label: "Fruit Trees" },
  { value: "ornamental-trees", label: "Ornamental Trees" },
  { value: "indigenous-trees", label: "Indigenous Trees" },
  { value: "hedge-plants", label: "Hedge Plants" },
  { value: "indoor-plants", label: "Indoor Plants" },
  { value: "herbs", label: "Herbs" },
  { value: "vegetable-seedlings", label: "Vegetable Seedlings" },
  { value: "flower-seedlings", label: "Flower Seedlings" },
];

export const SEEDLINGS: Seedling[] = [
  {
    id: "1",
    name: "Hass Avocado Seedling",
    slug: "hass-avocado-seedling",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 250,
    oldPrice: 300,
    description:
      "Premium Hass avocado seedlings grafted for early fruiting and high yield. Ideal for smallholder and commercial farming in Kenya's highland and mid-altitude zones.",
    shortDescription: "Premium grafted Hass avocado seedling for early fruiting.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg", "/sunny-meadow-landscape.jpg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 100,
    inStock: true,
    featured: true,
    bestseller: true,
    newArrival: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-01-15",
  },
  {
    id: "2",
    name: "Mango Seedling (Kent)",
    slug: "mango-seedling-kent",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 200,
    description:
      "Kent mango seedlings known for large, sweet, fiberless fruits with excellent keeping quality. Performs well in warm coastal and lowland regions.",
    shortDescription: "Sweet, fiberless Kent mango seedling.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "50-70 cm",
    potSize: "6 inch",
    stockQuantity: 80,
    inStock: true,
    featured: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-01-20",
  },
  {
    id: "3",
    name: "Macadamia Seedling",
    slug: "macadamia-seedling",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 350,
    oldPrice: 400,
    description:
      "High-yielding macadamia nut seedlings suited to Kenya's central highlands. Hardy, productive, and in high demand for export markets.",
    shortDescription: "High-yielding macadamia nut seedling.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "30-50 cm",
    potSize: "5 inch",
    stockQuantity: 60,
    inStock: true,
    featured: true,
    newArrival: true,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-02-01",
  },
  {
    id: "4",
    name: "Jacaranda Tree",
    slug: "jacaranda-tree",
    category: "ornamental-trees",
    categoryLabel: "Ornamental Trees",
    price: 150,
    description:
      "Stunning ornamental tree with vibrant purple-blue blooms. Perfect for avenues, compounds, and landscaping projects.",
    shortDescription: "Ornamental tree with vibrant purple-blue blooms.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "60-90 cm",
    potSize: "6 inch",
    stockQuantity: 50,
    inStock: true,
    featured: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-01-25",
  },
  {
    id: "5",
    name: "Bougainvillea Hedge",
    slug: "bougainvillea-hedge",
    category: "hedge-plants",
    categoryLabel: "Hedge Plants",
    price: 120,
    oldPrice: 150,
    description:
      "Colorful, drought-tolerant hedge plant ideal for fencing and boundary marking. Available in multiple bloom colors.",
    shortDescription: "Drought-tolerant colorful hedge plant.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "40-60 cm",
    potSize: "5 inch",
    stockQuantity: 70,
    inStock: true,
    featured: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-01-28",
  },
  {
    id: "6",
    name: "Cypress Tree",
    slug: "cypress-tree",
    category: "indigenous-trees",
    categoryLabel: "Indigenous Trees",
    price: 180,
    description:
      "Fast-growing indigenous cypress ideal for windbreaks, timber, and reforestation projects.",
    shortDescription: "Fast-growing indigenous cypress tree.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "80-110 cm",
    potSize: "8 inch",
    stockQuantity: 40,
    inStock: true,
    featured: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-02-05",
  },
  {
    id: "7",
    name: "Peace Lily",
    slug: "peace-lily",
    category: "indoor-plants",
    categoryLabel: "Indoor Plants",
    price: 300,
    description:
      "Elegant indoor plant with white blooms that thrives in low light and purifies indoor air. Great for homes and offices.",
    shortDescription: "Air-purifying indoor plant for low-light spaces.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "30-50 cm",
    potSize: "6 inch",
    stockQuantity: 30,
    inStock: true,
    featured: true,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Indirect light",
    watering: "Weekly",
    createdAt: "2026-02-10",
  },
  {
    id: "8",
    name: "Basil Herb Seedling",
    slug: "basil-herb-seedling",
    category: "herbs",
    categoryLabel: "Herbs",
    price: 80,
    description:
      "Aromatic basil herb seedling perfect for kitchen gardens and culinary use. Grows well in pots and garden beds.",
    shortDescription: "Aromatic culinary basil herb seedling.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "15-25 cm",
    potSize: "4 inch",
    stockQuantity: 90,
    inStock: true,
    featured: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-12",
  },
  {
    id: "9",
    name: "Tomato Seedling",
    slug: "tomato-seedling",
    category: "vegetable-seedlings",
    categoryLabel: "Vegetable Seedlings",
    price: 60,
    oldPrice: 75,
    description:
      "High-yield tomato seedlings suitable for open field and greenhouse farming. Disease-resistant variety.",
    shortDescription: "Disease-resistant high-yield tomato seedling.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "10-15 cm",
    potSize: "4 inch",
    stockQuantity: 120,
    inStock: true,
    featured: false,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-14",
  },
  {
    id: "10",
    name: "Rose Flower Seedling",
    slug: "rose-flower-seedling",
    category: "flower-seedlings",
    categoryLabel: "Flower Seedlings",
    price: 100,
    description:
      "Beautiful rose flower seedlings in assorted colors. Perfect for gardens, borders, and cut flower production.",
    shortDescription: "Assorted-color rose flower seedlings.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "20-35 cm",
    potSize: "5 inch",
    stockQuantity: 55,
    inStock: true,
    featured: false,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-16",
  },
  {
    id: "11",
    name: "Eucalyptus Tree",
    slug: "eucalyptus-tree",
    category: "indigenous-trees",
    categoryLabel: "Indigenous Trees",
    price: 160,
    description:
      "Fast-growing eucalyptus for timber, poles, and fuelwood. Suitable for agroforestry and farm forestry.",
    shortDescription: "Fast-growing eucalyptus for timber and fuelwood.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "90-120 cm",
    potSize: "8 inch",
    stockQuantity: 0,
    inStock: false,
    featured: false,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-01-10",
  },
  {
    id: "12",
    name: "Papaya Seedling",
    slug: "papaya-seedling",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 140,
    description:
      "Quick-fruiting papaya seedlings that bear fruit within 6-9 months. Sweet, nutritious flesh ideal for home consumption and sale.",
    shortDescription: "Quick-fruiting papaya seedling.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 65,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-18",
  },
  {
    id: "13",
    name: "Pixies Avocado (150sh)",
    slug: "pixies-avocado-150sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 150,
    description:
      "Pixies avocado seedlings at 150 shillings each. Compact variety ideal for small gardens and container growing.",
    shortDescription: "Pixies avocado seedling, 150sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg", "/sunny-meadow-landscape.jpg"],
    height: "30-50 cm",
    potSize: "5 inch",
    stockQuantity: 541,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "14",
    name: "Pixies Avocado (200sh)",
    slug: "pixies-avocado-200sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 200,
    description:
      "Pixies avocado seedlings at 200 shillings each. Compact variety ideal for small gardens and container growing.",
    shortDescription: "Pixies avocado seedling, 200sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "30-50 cm",
    potSize: "5 inch",
    stockQuantity: 7,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "15",
    name: "Washington Avocado (150sh)",
    slug: "washington-avocado-150sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 150,
    description:
      "Washington avocado seedlings at 150 shillings each. Reliable producer with good fruit quality.",
    shortDescription: "Washington avocado seedling, 150sh.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 152,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "16",
    name: "Mineola Avocado (200sh)",
    slug: "mineola-avocado-200sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 200,
    description:
      "Mineola avocado seedlings at 200 shillings each. High-yielding variety with excellent fruit size.",
    shortDescription: "Mineola avocado seedling, 200sh.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 368,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "17",
    name: "Tangerine Seedling (150sh)",
    slug: "tangerine-seedling-150sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 150,
    description:
      "Tangerine seedlings at 150 shillings each. Sweet, easy-to-peel citrus fruit perfect for home gardens.",
    shortDescription: "Tangerine seedling, 150sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 204,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "18",
    name: "Vandyke Mango (150sh)",
    slug: "vandyke-mango-150sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 150,
    description:
      "Vandyke mango seedlings at 150 shillings each. Productive mango variety with sweet, fiberless fruit.",
    shortDescription: "Vandyke mango seedling, 150sh.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "50-70 cm",
    potSize: "6 inch",
    stockQuantity: 213,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "19",
    name: "Ngoe Seedling (150sh)",
    slug: "ngoe-seedling-150sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 150,
    description:
      "Ngoe seedlings at 150 shillings each. Local variety well-adapted to Kenyan growing conditions.",
    shortDescription: "Ngoe seedling, 150sh.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 17,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "20",
    name: "Tommy Mango (150sh)",
    slug: "tommy-mango-150sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 150,
    description:
      "Tommy mango seedlings at 150 shillings each. Popular mango variety with large, sweet fruit.",
    shortDescription: "Tommy mango seedling, 150sh.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "50-70 cm",
    potSize: "6 inch",
    stockQuantity: 268,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "21",
    name: "Green Apple Seedling (300sh)",
    slug: "green-apple-seedling-300sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 300,
    description:
      "Green apple seedlings at 300 shillings each. Crisp, tart apples ideal for cooler highland regions.",
    shortDescription: "Green apple seedling, 300sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "60-90 cm",
    potSize: "8 inch",
    stockQuantity: 129,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "22",
    name: "Red Apple Seedling (300sh)",
    slug: "red-apple-seedling-300sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 300,
    description:
      "Red apple seedlings at 300 shillings each. Sweet, juicy red apples perfect for home orchards.",
    shortDescription: "Red apple seedling, 300sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "60-90 cm",
    potSize: "8 inch",
    stockQuantity: 87,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "23",
    name: "Tree Tomato Seedling (200sh)",
    slug: "tree-tomato-seedling-200sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 200,
    description:
      "Tree tomato (tamarillo) seedlings at 200 shillings each. Fast-growing fruit tree with nutritious, tangy fruit.",
    shortDescription: "Tree tomato seedling, 200sh.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "60-90 cm",
    potSize: "6 inch",
    stockQuantity: 92,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "24",
    name: "Macadamia Seedling (500sh)",
    slug: "macadamia-seedling-500sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 500,
    description:
      "Macadamia nut seedlings at 500 shillings each. High-value nut tree suited to Kenya's central highlands.",
    shortDescription: "Macadamia seedling, 500sh.",
    image: "/agricultural-field.jpg",
    images: ["/agricultural-field.jpg"],
    height: "30-50 cm",
    potSize: "5 inch",
    stockQuantity: 10,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "moderate",
    sunlight: "Full sun",
    watering: "Weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "25",
    name: "Fuerte Avocado (250sh)",
    slug: "fuerte-avocado-250sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 250,
    description:
      "Fuerte avocado seedlings at 250 shillings each. Classic pear-shaped avocado with rich, creamy flesh.",
    shortDescription: "Fuerte avocado seedling, 250sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 214,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "26",
    name: "Goldenhass Avocado (250sh)",
    slug: "goldenhass-avocado-250sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 250,
    description:
      "Goldenhass avocado seedlings at 250 shillings each. Golden-skinned hass variety with excellent flavor.",
    shortDescription: "Goldenhass avocado seedling, 250sh.",
    image: "/agrovet.jpeg",
    images: ["/agrovet.jpeg"],
    height: "40-60 cm",
    potSize: "6 inch",
    stockQuantity: 192,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "27",
    name: "Banana Longhorn (500sh)",
    slug: "banana-longhorn-500sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 500,
    description:
      "Banana longhorn suckers at 500 shillings each. Productive banana variety with large fruit bunches.",
    shortDescription: "Banana longhorn, 500sh.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "80-110 cm",
    potSize: "8 inch",
    stockQuantity: 14,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "28",
    name: "Sweet Banana (250sh)",
    slug: "sweet-banana-250sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 250,
    description:
      "Sweet banana suckers at 250 shillings each. Sweet, dessert-quality banana for home consumption.",
    shortDescription: "Sweet banana sucker, 250sh.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "80-110 cm",
    potSize: "8 inch",
    stockQuantity: 23,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
  {
    id: "29",
    name: "FHIA17 Banana (250sh)",
    slug: "fhia17-banana-250sh",
    category: "fruit-trees",
    categoryLabel: "Fruit Trees",
    price: 250,
    description:
      "FHIA17 banana suckers at 250 shillings each. Disease-resistant banana hybrid with high yield potential.",
    shortDescription: "FHIA17 banana sucker, 250sh.",
    image: "/sunny-meadow-landscape.jpg",
    images: ["/sunny-meadow-landscape.jpg"],
    height: "80-110 cm",
    potSize: "8 inch",
    stockQuantity: 40,
    inStock: true,
    featured: false,
    newArrival: true,
    careLevel: "easy",
    sunlight: "Full sun",
    watering: "Twice weekly",
    createdAt: "2026-02-20",
  },
];

export const getSeedlingBySlug = (slug: string) =>
  SEEDLINGS.find((s) => s.slug === slug);

export const getFeaturedSeedlings = () => SEEDLINGS.filter((s) => s.featured);

export const getSeedlingsByCategory = (category: SeedlingCategory) =>
  SEEDLINGS.filter((s) => s.category === category);

export const formatKES = (amount: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    minimumFractionDigits: 0,
  }).format(amount);

export interface SeedlingLot {
  variety: string;
  trays: number;
  collectionDate: string | null; // null means "ready now"
}

export const SEEDLING_LOTS: SeedlingLot[] = [
  { variety: "Terere", trays: 1, collectionDate: null },
  { variety: "Red Creole", trays: 1, collectionDate: "02.12" },
  { variety: "Muchina", trays: 6, collectionDate: "03.12" },
  { variety: "Kontinua", trays: 30, collectionDate: "05.12" },
  { variety: "Spinach", trays: 20, collectionDate: "05.12" },
  { variety: "Victoria", trays: 35, collectionDate: "09.12" },
  { variety: "Amaliz", trays: 2, collectionDate: "11.12" },
  { variety: "Chata", trays: 22, collectionDate: "12.12" },
  { variety: "Ranger", trays: 18, collectionDate: "12.12" },
  { variety: "Gallant", trays: 6, collectionDate: "14.12" },
  { variety: "Ansal", trays: 200, collectionDate: "15.12" },
  { variety: "Superbell", trays: 80, collectionDate: "20.12" },
];

export const getSeedlingLots = () => SEEDLING_LOTS;
