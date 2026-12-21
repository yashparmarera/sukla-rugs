import React from 'react';
import Image from 'next/image';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { SectionRule } from '@/components/ui/SectionRule';
import { Button } from '@/components/ui/Button';
import { Leaf, ShieldCheck, Droplet, Recycle } from 'lucide-react';

export const metadata = {
  title: 'Our Impact | SUKLA RUGS',
  description: 'How Sukla Rugs honours the earth and the people behind every rug: 100% natural fibres, AZO-free dyes, fair living wages, and zero child labour in Bhadohi.'
};

/* Figures that are verifiable from other pages on the site. No new claims. */
const FIGURES = [
  { value: '100%', label: 'Natural fibre — no synthetics, ever' },
  { value: 'AZO-free', label: 'Non-toxic dyes certified to protect health and air quality' },
  { value: '0', label: 'Child labour on any loom we work with' }
] as const;

const PILLARS = [
  {
    icon: Leaf,
    iconColour: 'text-emerald-700',
    heading: '100% Organic Natural Fibres',
    body: 'Every Sukla rug begins with pure New Zealand wool, undyed Indian raw wool, Bikaner silk, or natural jute. No polyester, polypropylene, or nylon is ever permitted in our looms — only fibres that the earth can reclaim when the rug has served its full life.'
  },
  {
    icon: Droplet,
    iconColour: 'text-blue-700',
    heading: 'AZO-Free Eco Dyeing',
    body: 'All pigments used in our Bhadohi vat dye houses are certified non-toxic, AZO-free, and heavy-metal-free. Protecting worker health in the dye shed is inseparable from protecting the air quality in your home decades later.'
  },
  {
    icon: ShieldCheck,
    iconColour: 'text-[var(--sukla-terracotta)]',
    heading: 'Fair Wages & Worker Care',
    body: 'Our weavers receive wages above regional minimums, access to healthcare, safe ergonomic working conditions, and educational support for their children. We publish these commitments not as marketing but as a floor we hold ourselves to.'
  },
  {
    icon: Recycle,
    iconColour: 'text-amber-700',
    heading: 'Biodegradable by Design',
    body: 'A 100% natural wool or jute rug safely returns to the earth at the end of its multi-decade lifespan — no microplastic residue, no landfill burden. Heirloom craft is the original sustainable model: buy once, keep for life.'
  }
] as const;

export default function OurImpactPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      {/* Hero */}
      <section aria-labelledby="impact-hero-heading" className="relative bg-[var(--sukla-charcoal)]">
        <Image
          src="/images/our-impact-hero.webp"
          alt="Natural wool fibres and sustainable Bhadohi craftsmanship"
          width={1920}
          height={1280}
          priority
          sizes="100vw"
          className="block h-[52svh] w-full object-cover md:h-[62svh]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
        />
        <div className="pointer-events-none absolute inset-0 z-10 flex items-end pb-10 md:items-center md:pb-0">
          <div className="editorial-container w-full">
            <div className="max-w-2xl space-y-4 text-center md:text-left">
              <span className="block text-[11px] uppercase tracking-[0.3em] text-white/80 font-sans">
                People &amp; Planet
              </span>
              <h1
                id="impact-hero-heading"
                className="display-lg text-3xl sm:text-4xl md:text-5xl text-white leading-tight"
              >
                Our Impact
              </h1>
              <p className="font-sans text-sm md:text-base text-white/80 leading-relaxed">
                Behind every rug is a family in Bhadohi. We build our business so that Village family earns well raise their children happily, works safely, and passes the craft to creation of every rug.
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 pb-16 md:pb-24">
        <div className="editorial-container">

          {/* Intro */}
          <section className="max-w-3xl mx-auto text-center space-y-5 pt-14 md:pt-20">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[var(--sukla-terracotta-text)] font-sans">
              <KnotGlyph size="sm" />
              <span>Craft That Gives Back</span>
            </div>
            <h2 className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
              Luxury Without the Hidden Cost
            </h2>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
              Most floor textiles are made with synthetic fibres that shed microplastics with every vacuum and end their lives in landfill. A Sukla rug is the opposite: natural from the first strand of wool to the final knot, dyed with pigments safe enough to touch, and built by hands paid fairly to build it well.
            </p>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
              We were founded in Bhadohi — India&apos;s carpet city — in 1977. The community that taught our family to weave is the same community that weaves for us today. What we do with that relationship is part of what we mean by impact.
            </p>
          </section>

          {/* Figures */}
          <section aria-label="Impact at a glance" className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-14 md:pt-16 max-w-4xl mx-auto text-center">
            {FIGURES.map((figure) => (
              <div key={figure.value} className="space-y-2">
                <span className="nums block display-lg text-3xl md:text-4xl text-[var(--sukla-charcoal)]">
                  {figure.value}
                </span>
                <span className="block font-sans text-xs text-[var(--sukla-taupe-text)] uppercase tracking-[0.15em]">
                  {figure.label}
                </span>
              </div>
            ))}
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* Four pillars */}
          <section aria-labelledby="impact-pillars-heading" className="max-w-4xl mx-auto space-y-10">
            <div className="text-center space-y-3">
              <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">What We Stand By</span>
              <h2 id="impact-pillars-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                Four Commitments, No Exceptions
              </h2>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {PILLARS.map((pillar) => (
                <li key={pillar.heading} className="space-y-3 border-t border-[var(--sukla-muted-border)] pt-6">
                  <pillar.icon className={`w-8 h-8 ${pillar.iconColour}`} aria-hidden="true" />
                  <h3 className="heading text-lg text-[var(--sukla-charcoal)]">{pillar.heading}</h3>
                  <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                    {pillar.body}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* Split: BTS image beside the earth section */}
          <section aria-labelledby="impact-earth-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--sukla-muted-border)] bg-[var(--sukla-sand)] lg:col-span-6">
              <Image
                src="/images/wages-impact%20(1).jpg"
                alt="Natural wool yarn hanks drying in sunlight at the Bhadohi workshop"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-5 lg:col-span-6">
              <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">The Material Truth</span>
              <h2 id="impact-earth-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                Built to Outlast Trends, Not the Planet
              </h2>
              <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
                Wool is a renewable protein fibre that regulates humidity, resists dust mites, and improves with careful use over decades. Jute is one of the fastest-growing natural crops on earth. Silk is a by-product of agriculture practiced in India for millennia. None of these fibres require petroleum to produce, and all of them can re-enter the soil safely when their time is done.
              </p>
              <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
                We refuse synthetics not because they are cheaper or easier to source, but because a rug is an intimate object. It lives underfoot, breathed over, touched daily. What it is made of matters.
              </p>
            </div>
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* Pull quote */}
          <section aria-label="Our philosophy" className="max-w-3xl mx-auto text-center">
            <blockquote className="font-serif italic text-xl md:text-2xl text-[var(--sukla-charcoal)]/85 leading-relaxed">
              &quot;The most sustainable object is one made so well it never needs replacing.&quot;
            </blockquote>
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* People section */}
          <section aria-labelledby="impact-people-heading" className="max-w-3xl mx-auto text-center space-y-6">
            <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">The Human Side of Impact</span>
            <h2 id="impact-people-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
              Sustainability Starts With People
            </h2>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
              An environmentally responsible supply chain that underpays its workers is not responsible at all. Our weavers are master craftspeople who have spent years learning a skill that cannot be automated. They deserve wages that reflect that, working conditions that respect their bodies, and a relationship with the brands they supply that extends beyond a purchase order.
            </p>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
              Zero child labour is not a talking point — it is a hard rule, applied to every workshop in our network. When children in a weaving family grow up safe, educated, and free to choose their path, the craft they may one day choose to continue carries something the market cannot manufacture: genuine inheritance.
            </p>
          </section>

          {/* CTA */}
          <section className="text-center space-y-6 pt-16 md:pt-20">
            <h2 className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
              See Where Every Rug Begins
            </h2>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed max-w-xl mx-auto">
              Follow the nine craft stages from raw fibre to finished floor textile, or meet the artisans whose hands make it possible.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button href="/process" variant="primary" size="lg">
                Explore The Craft Stages
              </Button>
              <Button href="/artisans" variant="outline" size="lg">
                Meet The Artisans
              </Button>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}
