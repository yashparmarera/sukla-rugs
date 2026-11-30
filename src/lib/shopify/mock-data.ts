import { Collection, Product, JournalArticle, Review } from '@/types';

export const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 'gid://shopify/Collection/1',
    handle: 'hand-knotted-oushak',
    title: 'Hand-Knotted Oushak',
    description: 'Inspired by classic Anatolian motifs and masterfully woven in Bhadohi using premium hand-spun New Zealand wool.',
    accentColor: '#9E3324',
    productCount: 4,
    heroTagline: 'Time-honored knotting techniques meeting modern muted aesthetics.',
    image: {
      id: 'img-col-oushak',
      url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85',
      altText: 'Hand-Knotted Oushak Rug in sunlit room'
    }
  },
  {
    id: 'gid://shopify/Collection/2',
    handle: 'persian-hand-tufted',
    title: 'Persian Hand-Tufted',
    description: 'High-density pile featuring heritage medallions and plush wool loops tailored for tactile comfort.',
    accentColor: '#3C4149',
    productCount: 3,
    heroTagline: 'Deep plush pile and intricate heritage geometry.',
    image: {
      id: 'img-col-persian',
      url: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=1200&q=85',
      altText: 'Persian Hand-Tufted rug detail'
    }
  },
  {
    id: 'gid://shopify/Collection/3',
    handle: 'modern-hand-tufted',
    title: 'Modern Hand-Tufted',
    description: 'Architectural lines, abstract shapes, and subtle low-profile textures designed for modern interior spaces.',
    accentColor: '#45461D',
    productCount: 3,
    heroTagline: 'Minimalist forms crafted with uncompromising artisanal precision.',
    image: {
      id: 'img-col-modern',
      url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
      altText: 'Modern Hand-Tufted rug in minimal interior'
    }
  },
  {
    id: 'gid://shopify/Collection/4',
    handle: 'hand-woven-rugs',
    title: 'Hand-Woven Rugs',
    description: 'Reversible flatweaves and dhurries embodying light, tactile elegance and flexible room layering.',
    accentColor: '#A48C94',
    productCount: 3,
    heroTagline: 'Versatile, reversible flatweaves crafted on traditional pit looms.',
    image: {
      id: 'img-col-woven',
      url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1200&q=85',
      altText: 'Hand-Woven flatweave rug'
    }
  },
  {
    id: 'gid://shopify/Collection/5',
    handle: 'the-artisan-loop-collection',
    title: 'The Artisan Loop Collection',
    description: 'Uncut high-low loops providing rich textural depth underfoot with organic un-dyed wool blends.',
    accentColor: '#49201B',
    productCount: 3,
    heroTagline: 'Tactile loop structures derived from un-dyed natural raw wool.',
    image: {
      id: 'img-col-loop',
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=85',
      altText: 'Textured artisan loop rug texture'
    }
  },
  {
    id: 'gid://shopify/Collection/6',
    handle: 'hand-woven-jute',
    title: 'Hand-Woven Jute',
    description: 'Sustainably harvested natural jute fibers, hand-spun and woven for resilient, textured living spaces.',
    accentColor: '#3F9196',
    productCount: 3,
    heroTagline: 'Earthy warmth and natural fiber resilience.',
    image: {
      id: 'img-col-jute',
      url: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1200&q=85',
      altText: 'Natural jute hand-braided rug'
    }
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'gid://shopify/Product/101',
    handle: 'desert-loom-oushak',
    title: 'Desert Loom (Knotted)',
    subtitle: 'Hand-Knotted Oushak Rug in Sun-Washed Terracotta & Ivory',
    description: 'The Desert Loom is a masterpiece of Anatolian-inspired restraint. Hand-knotted by master artisans in Bhadohi using hand-spun New Zealand wool, it features subtle abrashes and muted terracotta tones that bring organic warmth to living spaces.',
    collection: {
      title: 'Hand-Knotted Oushak',
      handle: 'hand-knotted-oushak',
      accentColor: '#9E3324'
    },
    priceRange: {
      minVariantPrice: { amount: '1850.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '4200.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-dl-1',
      url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
      altText: 'Desert Loom Hand-Knotted Oushak Rug'
    },
    images: [
      {
        id: 'img-dl-1',
        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
        altText: 'Desert Loom Hand-Knotted Oushak Rug Primary View',
        type: 'primary'
      },
      {
        id: 'img-dl-2',
        url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
        altText: 'Desert Loom Rug in Living Room Interior',
        type: 'lifestyle'
      },
      {
        id: 'img-dl-3',
        url: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=1400&q=85',
        altText: 'Close up knot texture detail',
        type: 'detail'
      },
      {
        id: 'img-dl-4',
        url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1400&q=85',
        altText: 'Fringe and finished selvage edge',
        type: 'fringe'
      }
    ],
    options: [
      { name: 'Size', values: ["6' x 9'", "8' x 10'", "9' x 12'", "10' x 14'"] },
      { name: 'Color', values: ['Terracotta / Ivory', 'Desert Sand'] }
    ],
    variants: [
      {
        id: 'var-dl-6x9',
        title: "6' x 9' / Terracotta / Ivory",
        price: { amount: '1850.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "6' x 9'" }, { name: 'Color', value: 'Terracotta / Ivory' }],
        dimensions: "6' x 9' (183cm x 274cm)"
      },
      {
        id: 'var-dl-8x10',
        title: "8' x 10' / Terracotta / Ivory",
        price: { amount: '2800.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }, { name: 'Color', value: 'Terracotta / Ivory' }],
        dimensions: "8' x 10' (244cm x 305cm)"
      },
      {
        id: 'var-dl-9x12',
        title: "9' x 12' / Terracotta / Ivory",
        price: { amount: '3600.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "9' x 12'" }, { name: 'Color', value: 'Terracotta / Ivory' }],
        dimensions: "9' x 12' (274cm x 366cm)"
      }
    ],
    metafields: {
      technique: 'Hand-Knotted',
      material: '100% Hand-Spun New Zealand Wool',
      color_family: 'Terracotta / Ivory / Taupe',
      origin_region: 'Bhadohi, Uttar Pradesh, India',
      care_instructions: 'Rotate every 6 months. Vacuum without beater bar. Professional dry cleaning only.',
      pile_height: '0.4 inches (10mm)',
      weight: '0.8 lbs / sq. ft.',
      knots_per_sq_inch: '80 Knots / SQI',
      construction: 'Hand-Knotted on Vertical Loom',
      craft_duration: '14 weeks of hand knotting by 3 artisans',
      product_story: 'Rooted in classic Oushak geometry, each knot is tied individually by hand on traditional wooden looms in Bhadohi. Natural abrash variations in yarn colors give every rug its distinctive vintage character.'
    },
    tags: ['Oushak', 'Hand-Knotted', 'Terracotta', 'Wool', 'Living Room', 'Best Seller'],
    availableForSale: true,
    rating: 4.9,
    reviewCount: 18,
    createdAt: '2026-01-15'
  },
  {
    id: 'gid://shopify/Product/102',
    handle: 'anatolian-heritage',
    title: 'Anatolian Heritage',
    subtitle: 'Classic Hand-Knotted Medallion Rug in Indigo & Soft Taupe',
    description: 'Anatolian Heritage captures centuries of weaving tradition with softly washed indigo hues and botanical scrollwork. Hand-knotted over 16 weeks in Bhadohi.',
    collection: {
      title: 'Hand-Knotted Oushak',
      handle: 'hand-knotted-oushak',
      accentColor: '#9E3324'
    },
    priceRange: {
      minVariantPrice: { amount: '2100.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '4800.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-ah-1',
      url: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=1400&q=85',
      altText: 'Anatolian Heritage Hand-Knotted Rug'
    },
    images: [
      {
        id: 'img-ah-1',
        url: 'https://images.unsplash.com/photo-1579656381226-5fc0f0100c3b?auto=format&fit=crop&w=1400&q=85',
        altText: 'Anatolian Heritage Primary View',
        type: 'primary'
      },
      {
        id: 'img-ah-2',
        url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=85',
        altText: 'In room setting',
        type: 'lifestyle'
      }
    ],
    options: [
      { name: 'Size', values: ["8' x 10'", "9' x 12'", "10' x 14'"] }
    ],
    variants: [
      {
        id: 'var-ah-8x10',
        title: "8' x 10' / Indigo / Taupe",
        price: { amount: '3100.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }],
        dimensions: "8' x 10' (244cm x 305cm)"
      }
    ],
    metafields: {
      technique: 'Hand-Knotted',
      material: 'Hand-Spun Wool with Bikaner Silk Accents',
      color_family: 'Indigo / Muted Taupe',
      origin_region: 'Bhadohi, Uttar Pradesh, India',
      pile_height: '0.35 inches',
      knots_per_sq_inch: '100 Knots / SQI',
      craft_duration: '16 weeks',
      construction: 'Hand-Knotted'
    },
    tags: ['Oushak', 'Hand-Knotted', 'Indigo', 'Silk Blend', 'Dining Room'],
    availableForSale: true,
    rating: 5.0,
    reviewCount: 12,
    createdAt: '2026-02-01'
  },
  {
    id: 'gid://shopify/Product/103',
    handle: 'isfahan-grace',
    title: 'Isfahan Grace',
    subtitle: 'Persian Hand-Tufted Wool Rug in Muted Sand & Charcoal',
    description: 'Isfahan Grace reconciles classical Persian medallion symmetry with modern ivory and charcoal tones. Dense wool pile hand-tufted with latex backing for longevity.',
    collection: {
      title: 'Persian Hand-Tufted',
      handle: 'persian-hand-tufted',
      accentColor: '#3C4149'
    },
    priceRange: {
      minVariantPrice: { amount: '1250.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '2900.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-ig-1',
      url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
      altText: 'Isfahan Grace Persian Hand-Tufted Rug'
    },
    images: [
      {
        id: 'img-ig-1',
        url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=85',
        altText: 'Isfahan Grace Primary View',
        type: 'primary'
      }
    ],
    options: [{ name: 'Size', values: ["6' x 9'", "8' x 10'", "9' x 12'"] }],
    variants: [
      {
        id: 'var-ig-8x10',
        title: "8' x 10' / Ivory & Charcoal",
        price: { amount: '1950.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }],
        dimensions: "8' x 10'"
      }
    ],
    metafields: {
      technique: 'Hand-Tufted',
      material: '100% Indian Wool Pile with Natural Latex Backing',
      color_family: 'Ivory / Charcoal / Sand',
      origin_region: 'Bhadohi, Uttar Pradesh, India',
      pile_height: '0.6 inches (15mm)',
      weight: '1.1 lbs / sq. ft.',
      construction: 'Hand-Tufted'
    },
    tags: ['Persian', 'Hand-Tufted', 'Ivory', 'Charcoal', 'Plush'],
    availableForSale: true,
    rating: 4.8,
    reviewCount: 9,
    createdAt: '2026-01-20'
  },
  {
    id: 'gid://shopify/Product/104',
    handle: 'linear-shadow',
    title: 'Linear Shadow',
    subtitle: 'Modern Hand-Tufted Architectural Loop in Olive & Slate',
    description: 'Designed for contemporary living spaces, Linear Shadow features sharp cut-and-loop wool structures in earthy olive and quiet slate gray.',
    collection: {
      title: 'Modern Hand-Tufted',
      handle: 'modern-hand-tufted',
      accentColor: '#45461D'
    },
    priceRange: {
      minVariantPrice: { amount: '1100.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '2600.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-ls-1',
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
      altText: 'Linear Shadow Modern Hand-Tufted Rug'
    },
    images: [
      {
        id: 'img-ls-1',
        url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
        altText: 'Linear Shadow View',
        type: 'primary'
      }
    ],
    options: [{ name: 'Size', values: ["6' x 9'", "8' x 10'", "9' x 12'"] }],
    variants: [
      {
        id: 'var-ls-8x10',
        title: "8' x 10' / Olive & Slate",
        price: { amount: '1750.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }],
        dimensions: "8' x 10'"
      }
    ],
    metafields: {
      technique: 'Hand-Tufted Cut & Loop',
      material: '100% Wool',
      color_family: 'Olive / Slate Gray',
      origin_region: 'Bhadohi, Uttar Pradesh, India',
      pile_height: '0.5 inches',
      construction: 'Hand-Tufted'
    },
    tags: ['Modern', 'Hand-Tufted', 'Olive', 'Geometric', 'Architectural'],
    availableForSale: true,
    rating: 4.9,
    reviewCount: 15,
    createdAt: '2026-02-10'
  },
  {
    id: 'gid://shopify/Product/105',
    handle: 'desert-loom-woven',
    title: 'Desert Loom (Woven)',
    subtitle: 'Reversible Hand-Woven Wool Flatweave in Dusty Rose & Clay',
    description: 'The woven expression of Desert Loom. A lightweight, reversible flatweave dhurrie crafted on wooden pit looms, perfect for dining rooms and sunlit hallways.',
    collection: {
      title: 'Hand-Woven Rugs',
      handle: 'hand-woven-rugs',
      accentColor: '#A48C94'
    },
    priceRange: {
      minVariantPrice: { amount: '750.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '1800.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-dlw-1',
      url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1400&q=85',
      altText: 'Desert Loom Woven Flatweave Rug'
    },
    images: [
      {
        id: 'img-dlw-1',
        url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=1400&q=85',
        altText: 'Desert Loom Woven Flatweave Primary View',
        type: 'primary'
      }
    ],
    options: [{ name: 'Size', values: ["5' x 8'", "8' x 10'", "9' x 12'"] }],
    variants: [
      {
        id: 'var-dlw-8x10',
        title: "8' x 10' / Dusty Rose",
        price: { amount: '1200.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }],
        dimensions: "8' x 10'"
      }
    ],
    metafields: {
      technique: 'Hand-Woven Flatweave',
      material: '100% Hand-Spun Wool & Cotton Warp',
      color_family: 'Dusty Rose / Clay / Cream',
      origin_region: 'Bhadohi, Uttar Pradesh, India',
      pile_height: '0.2 inches (Flatweave)',
      construction: 'Hand-Woven Pit Loom'
    },
    tags: ['Hand-Woven', 'Flatweave', 'Reversible', 'Rose', 'Bedroom'],
    availableForSale: true,
    rating: 4.7,
    reviewCount: 7,
    createdAt: '2026-02-15'
  },
  {
    id: 'gid://shopify/Product/106',
    handle: 'kashi-organic-jute',
    title: 'Kashi Organic Jute',
    subtitle: 'Hand-Braided Natural Jute Runner in Earthy Sand',
    description: 'Sustainably harvested golden jute fibers braided by hand in Uttar Pradesh. Brings organic grounding texture, heavy durability, and natural golden hues.',
    collection: {
      title: 'Hand-Woven Jute',
      handle: 'hand-woven-jute',
      accentColor: '#3F9196'
    },
    priceRange: {
      minVariantPrice: { amount: '450.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '1200.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-kj-1',
      url: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1400&q=85',
      altText: 'Kashi Organic Jute Rug'
    },
    images: [
      {
        id: 'img-kj-1',
        url: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=1400&q=85',
        altText: 'Kashi Jute View',
        type: 'primary'
      }
    ],
    options: [{ name: 'Size', values: ["3' x 10' Runner", "6' x 9'", "8' x 10'"] }],
    variants: [
      {
        id: 'var-kj-8x10',
        title: "8' x 10' / Natural Jute",
        price: { amount: '850.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }],
        dimensions: "8' x 10'"
      }
    ],
    metafields: {
      technique: 'Hand-Braided & Woven',
      material: '100% Natural Organic Jute',
      color_family: 'Natural Sand / Golden Hemp',
      origin_region: 'Uttar Pradesh, India',
      pile_height: '0.45 inches',
      construction: 'Hand-Braided'
    },
    tags: ['Jute', 'Natural Fiber', 'Organic', 'Entryway', 'Living Room'],
    availableForSale: true,
    rating: 4.9,
    reviewCount: 22,
    createdAt: '2026-01-10'
  },
  {
    id: 'gid://shopify/Product/107',
    handle: 'ganges-pebble-loop',
    title: 'Ganges Pebble Loop',
    subtitle: 'High-Low Artisan Loop Rug in Un-Dyed Natural Wool',
    description: 'Inspired by the rounded pebbles along the Ganges River, this rug utilizes variable high-low un-cut wool loops for an extraordinary tactile sensory experience.',
    collection: {
      title: 'The Artisan Loop Collection',
      handle: 'the-artisan-loop-collection',
      accentColor: '#49201B'
    },
    priceRange: {
      minVariantPrice: { amount: '1600.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '3800.00', currencyCode: 'USD' }
    },
    featuredImage: {
      id: 'img-gp-1',
      url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
      altText: 'Ganges Pebble Loop Rug Texture'
    },
    images: [
      {
        id: 'img-gp-1',
        url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
        altText: 'Ganges Pebble Loop Primary',
        type: 'primary'
      }
    ],
    options: [{ name: 'Size', values: ["6' x 9'", "8' x 10'", "9' x 12'"] }],
    variants: [
      {
        id: 'var-gp-8x10',
        title: "8' x 10' / Natural Cream",
        price: { amount: '2400.00', currencyCode: 'USD' },
        availableForSale: true,
        selectedOptions: [{ name: 'Size', value: "8' x 10'" }],
        dimensions: "8' x 10'"
      }
    ],
    metafields: {
      technique: 'High-Low Un-Cut Loop',
      material: '100% Un-Dyed Organic Indian Wool',
      color_family: 'Natural Off-White / Pebble Gray',
      origin_region: 'Bhadohi, Uttar Pradesh, India',
      pile_height: '0.65 inches',
      construction: 'Hand-Tufted Loop'
    },
    tags: ['Loop', 'Textured', 'Un-Dyed', 'Wool', 'Luxury'],
    availableForSale: true,
    rating: 5.0,
    reviewCount: 11,
    createdAt: '2026-02-05'
  }
];

// Article content: paragraphs separated by a blank line; a line starting with "## " is a subheading.
export const MOCK_JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'j-6',
    slug: 'hands-of-heritage-weavers-behind-sukla-rugs',
    title: 'Hands of Heritage: Weavers Behind Sukla Rugs',
    heading: 'Hands of Heritage: Weavers Behind Sukla Rugs',
    metaTitle: 'Hands of Heritage: Weavers Behind Sukla Rugs',
    metaDescription: 'Meet the experienced master weavers behind Sukla Rugs. Discover how decades of heritage hand-weaving meet modern style to bring warm, handmade rugs into your living room.',
    excerpt: 'Meet the experienced master weavers behind Sukla Rugs. Discover how decades of heritage hand-weaving meet modern style to bring warm, handmade rugs into your living room.',
    content: `Look closely at the lines on their faces and the calm strength in their eyes. Every wear they have lived tells a story of patience, dedication, and quiet pride. For these master weavers, weaving is not just a job—it is a lifelong bond passed down like a precious family blessing.

Sitting together in their everyday warmth, wearing Sukla Rugs shirts that reflect their shared identity, these artisans have stood with us for years. Their age speaks of decades spent learning the rhythm of every knot and thread. Experience cannot be rushed, and you can feel those years of skill in every single rug they create.

## Connecting Heritage Weaving with Modern Living

Today, the world moves fast, and home styles keep changing. Yet true beauty never loses its soul. Our weavers take age-old Indian heritage weaving techniques and blend them smoothly with modern designs, colors, and textures that fit today's homes.`,
    category: 'Heritage',
    author: 'Sukla Rugs',
    publishedAt: '2026-11-27',
    readTime: '2 min read',
    image: {
      id: 'j-img-6',
      url: '/images/blog/blog1-w1200.webp',
      altText: 'Four older master weavers in Sukla Rugs shirts sitting together on a bench beside a brick wall',
      width: 1200,
      height: 512
    },
    unoptimizedImage: true,
    tags: ['Artisans', 'Heritage', 'Craftsmanship']
  },
  {
    id: 'j-5',
    slug: 'empowering-women-artisans-of-bhadohi',
    title: 'Empowering Women Artisans of Bhadohi | Sukla Rugs',
    heading: 'Empowering Every Thread: The Women Artisans of Bhadohi',
    metaTitle: 'Empowering Women Artisans of Bhadohi | Sukla Rugs',
    metaDescription: "Meet the women weavers of Bhadohi, India's Carpet City. Working from home, they earn independent incomes while hand-spinning heritage into Sukla Rugs.",
    excerpt: "Meet the women weavers of Bhadohi, India's Carpet City. Working from home, they earn independent incomes while hand-spinning heritage into Sukla Rugs.",
    // TODO: the supplied copy is cut off mid-sentence ("pouring genuine care into"). Do not invent the ending; replace once the owner supplies it.
    content: `Behind the intricate patterns and rich textures of every Sukla Rug, there is a quiet, powerful force sitting in the courtyards of Bhadohi—the Carpet City of India.

Meet the women who bring our rugs to life. Working straight from the comfort of their homes, with yarn spinning through their hands, they do not just prep and weave threads—they weave independence, self-reliance, and dignity into their everyday lives.

## Not Just Employees, But Our Family

At Sukla Rugs, we don't look at these women as mere workers or employees. They are family.

They balance their homes, their children, and their community with their craft. There are no punch-in clocks or rigid routines here; instead, there is a natural rhythm of dedication. Working right outside their doorsteps, they take ownership of their craft, pouring genuine care into`,
    category: 'Craft',
    author: 'Sukla Rugs',
    publishedAt: '2026-11-27',
    readTime: '2 min read',
    image: {
      id: 'j-img-5',
      url: '/images/blog/blog2-w1200.webp',
      altText: 'A woman artisan in a colorful sari spinning yarn outdoors in front of a brick wall in Bhadohi',
      width: 1200,
      height: 512
    },
    unoptimizedImage: true,
    tags: ['Artisans', 'Community', 'Bhadohi']
  },
  {
    id: 'j-4',
    slug: 'the-smiles-you-support-sukla-rugs-community-impact',
    title: 'The Smiles You Support | Sukla Rugs Community Impact',
    heading: 'The Smiles You Support: Every Rug Builds a Brighter Future',
    metaTitle: 'The Smiles You Support | Sukla Rugs Community Impact',
    metaDescription: "Every rug you buy from Sukla Rugs supports children's education, sports, nutrition, and future—and honors the artisan families who craft with us.",
    excerpt: "Every rug you buy from Sukla Rugs supports children's education, sports, nutrition, and future—and honors the artisan families who craft with us.",
    // NOTE: supplied copy ends after "help children grow strong."; owner may supply a continuation.
    content: `Look at those bright, wide, carefree smiles. A child's laughter is one of the purest things in the world—full of hope, energy, and dreams waiting to bloom. Behind every joyful face here is a family working with heart, and a brand that believes success means lifting people up together.

Their parents work alongside Sukla Rugs not like distant employees, but like true family. We share milestones, everyday struggles, and pride in our craft. When you bring a Sukla Rug into your home, that bond stretches even further—reaching the children who grow up watching their parents' dedication.

## How Every Rug Makes Their Smile Brighter

Every single carpet you purchase helps make these smiles shine even brighter. From every sale, Sukla Rugs sets aside a portion to support the things that help children grow strong.`,
    category: 'Heritage',
    author: 'Sukla Rugs',
    publishedAt: '2026-11-27',
    readTime: '2 min read',
    image: {
      id: 'j-img-4',
      url: '/images/blog/blog3-w1200.webp',
      altText: 'A group of smiling children laughing together on a sunlit beach',
      width: 1200,
      height: 512
    },
    unoptimizedImage: true,
    tags: ['Community', 'Artisans', 'Heritage']
  }
];

/** Placeholder reviews. Reviewer names, places and photos are the current ones; the review text is the earlier mock copy. */
export const MOCK_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    author: 'Steven',
    location: 'Brooklyn, CT',
    rating: 5,
    date: 'February 14, 2026',
    title: 'An absolute centerpiece in our living room',
    content: 'The Desert Loom in Terracotta is even more mesmerizing in person. The abrash variations give it such depth. You can feel the weight of genuine Bhadohi craftsmanship underfoot.',
    verifiedPurchase: true,
    avatar: '/images/review/review-1.jpg'
  },
  {
    id: 'rev-2',
    author: 'Crystal Watson',
    location: 'Columbia, MO',
    rating: 5,
    date: 'January 28, 2026',
    title: 'Unmatched texture and understated luxury',
    content: 'Ordered the Ganges Pebble Loop for our penthouse library. The high-low loop structure feels incredible barefoot. Delivered seamlessly in protective custom casing.',
    verifiedPurchase: true,
    avatar: '/images/review/review-2.jpg'
  },
  {
    id: 'rev-3',
    author: 'Akshit',
    location: 'Mumbai',
    rating: 5,
    date: 'January 10, 2026',
    title: 'Exquisite color density and wool quality',
    content: 'The Anatolian Heritage rug has transformed our dining room. The indigo dye changes softly from daylight to evening illumination.',
    verifiedPurchase: true,
    avatar: '/images/review/review-3.jpg'
  },
  {
    id: 'rev-4',
    author: 'Olivia Bennett',
    location: 'Dubai, UAE',
    rating: 5,
    date: 'October 6, 2026',
    title: 'A beautiful balance of warmth and character',
    content: 'The rug brings a calm, understated elegance to our living space. Its subtle texture and soft neutral tones complement the furniture beautifully. It has become one of our favourite details in the room.',
    verifiedPurchase: true
  },
  {
    id: 'rev-5',
    author: 'Ethan Williams',
    location: 'Portland, OR, USA',
    rating: 5,
    date: 'October 19, 2026',
    title: 'A statement piece without overpowering the room',
    content: 'We wanted something distinctive yet easy to style, and this rug was exactly what we had in mind. The pattern adds character to the room while keeping the overall look balanced and inviting.',
    verifiedPurchase: true
  },
  {
    id: 'rev-6',
    author: 'Charlotte Miller',
    location: 'Abu Dhabi, UAE',
    rating: 5,
    date: 'November 2, 2026',
    title: 'The perfect finishing touch for our home',
    content: "The rug adds beautiful depth and character to our dining space. Its colours look different throughout the day, creating a warm and welcoming atmosphere. We're very happy with how it completes the room.",
    verifiedPurchase: true
  }
];