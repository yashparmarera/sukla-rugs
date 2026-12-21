import React from 'react';
import Image from 'next/image';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { Leaf, ShieldCheck, Droplet, Recycle } from 'lucide-react';

export const metadata = {
  title: 'Sustainability & Ethical Craft | SUKLA RUGS',
  description: 'Our environmental pledge: 100% natural biodegradable wool and jute, non-toxic AZO-free dyes, and fair-wage artisan employment in Bhadohi.'
};

export default function SustainabilityPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      {/* Hero — same layout as /artisans */}
      <section aria-labelledby="sustainability-hero-heading" className="relative bg-[var(--sukla-charcoal)]">
        <Image
          src="/images/our-impact-hero.webp"
          alt="Sukla Rugs sustainable natural fibers and ethical craftsmanship in Bhadohi"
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
                Ethical Responsibility
              </span>
              <h1
                id="sustainability-hero-heading"
                className="display-lg text-3xl sm:text-4xl md:text-5xl text-white leading-tight"
              >
                Sustainability &amp; Material Integrity
              </h1>
              <p className="font-sans text-sm md:text-base text-white/80 leading-relaxed">
                Heirloom rugs are inherently sustainable — crafted from renewable natural fibres designed to last generations, not landfills.
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 pt-14 md:pt-20 pb-16 md:pb-24">
        <div className="editorial-container max-w-4xl mx-auto space-y-16">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-white border border-[var(--sukla-muted-border)] space-y-4">
              <Leaf className="w-8 h-8 text-emerald-700" />
              <h3 className="heading text-lg"><span className="nums">100%</span> Organic Natural Fibers</h3>
              <p className="text-sm font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">
                We use pure New Zealand wool, un-dyed Indian raw wool, Bikaner silk, and natural jute. No synthetic plastic yarns (polyester, polypropylene, or nylon) are ever permitted in our looms.
              </p>
            </div>

            <div className="p-8 bg-white border border-[var(--sukla-muted-border)] space-y-4">
              <Droplet className="w-8 h-8 text-blue-700" />
              <h3 className="heading text-lg">AZO-Free Eco Dyeing</h3>
              <p className="text-sm font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">
                All dye pigments used in our Bhadohi vat dye houses are certified non-toxic, AZO-free, and heavy-metal-free, protecting both worker health and home indoor air quality.
              </p>
            </div>

            <div className="p-8 bg-white border border-[var(--sukla-muted-border)] space-y-4">
              <ShieldCheck className="w-8 h-8 text-[var(--sukla-terracotta)]" />
              <h3 className="heading text-lg">Fair Living Wages &amp; Care</h3>
              <p className="text-sm font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">
                Our weavers receive wages 35% above regional minimum baselines, healthcare access, safe ergonomics, and educational scholarships for weaver children.
              </p>
            </div>

            <div className="p-8 bg-white border border-[var(--sukla-muted-border)] space-y-4">
              <Recycle className="w-8 h-8 text-amber-700" />
              <h3 className="heading text-lg">Biodegradable Legacy</h3>
              <p className="text-sm font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">
                At the end of its multi-decade lifespan, a 100% natural wool or jute rug safely returns to the earth without leaving microplastic residues.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
