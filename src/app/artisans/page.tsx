import React from 'react';
import Image from 'next/image';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { SectionRule } from '@/components/ui/SectionRule';
import { Button } from '@/components/ui/Button';

export const metadata = {
  title: 'Artisans of Bhadohi | SUKLA RUGS',
  description: 'Meet the master weaver collective of Bhadohi, Uttar Pradesh. Generations of human skill behind every hand-knotted and hand-tufted rug.'
};

/* Figures reuse claims already published on this site (family foundation year,
   craft-stage count, weeks of hand-knotting per rug). No new numbers. */
const FIGURES = [
  { value: '1977', label: 'Family foundation laid in Bhadohi' },
  { value: '8', label: 'Craft stages behind every rug' },
  { value: '12–16', label: 'Weeks of hand-knotting on the loom' }
] as const;

export default function ArtisansPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      {/* Hero: owner-supplied photo of the weaving collective, pre-optimized as
          a 1920px WebP so next/image serves responsive sizes from a light file
          instead of resizing the 13 MB camera original on demand. Overlay text
          matches the customisation hero treatment. */}
      <section aria-labelledby="artisans-hero-heading" className="relative bg-[var(--sukla-charcoal)]">
        <Image
          src="/images/artisans-of-bhadohi-new-hero.webp"
          alt="Sukla Rugs master weavers at work in Bhadohi"
          width={1920}
          height={1472}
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
                The Hands Behind The Loom
              </span>
              <h1
                id="artisans-hero-heading"
                className="display-lg text-3xl sm:text-4xl md:text-5xl text-white leading-tight"
              >
                Artisans of Bhadohi
              </h1>
              <p className="font-sans text-sm md:text-base text-white/80 leading-relaxed">
                Behind every SUKLA RUG are the hands of master weavers whose craft knowledge has been refined across generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 pb-16 md:pb-24">
        <div className="editorial-container">

          {/* Intro narrative */}
          <section className="max-w-3xl mx-auto text-center space-y-5 pt-14 md:pt-20">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[var(--sukla-terracotta-text)] font-sans">
              <KnotGlyph size="sm" />
              <span>A Carpet Town Called Home</span>
            </div>
            <h2 className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
              Where Every Knot Begins With a Person
            </h2>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
              Bhadohi, in the carpet belt of Uttar Pradesh, is a town that learned to speak in knots. Children grow up to the rhythm of the charkha and the beat of the loom comb, and master weavers carry graph maps and dye recipes that were never written down — only handed over. A Sukla rug begins here, with wool and silk and jute that these hands turn into floor textiles meant to outlive their makers.
            </p>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
              We work with the same weaving families season after season. Their signatures live quietly in every rug: the abrash that shifts across a field of colour, the hand-bound selvage, the pile sheared to the millimetre so a pattern reads clearly underfoot.
            </p>
          </section>

          {/* Figures: minimal numeric anchors, all already site-published */}
          <section aria-label="Craft by the numbers" className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-14 md:pt-16 max-w-4xl mx-auto text-center">
            {FIGURES.map((figure) => (
              <div key={figure.value} className="space-y-2">
                <span className="nums block display-lg text-3xl md:text-4xl text-[var(--sukla-charcoal)]">{figure.value}</span>
                <span className="block font-sans text-xs text-[var(--sukla-taupe-text)] uppercase tracking-[0.15em]">
                  {figure.label}
                </span>
              </div>
            ))}
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* Workshop split: owner BTS photograph beside craft narrative */}
          <section aria-labelledby="artisans-craft-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[var(--sukla-muted-border)] bg-[var(--sukla-sand)] lg:col-span-6">
              <Image
                src="/images/BTS/bts-1.jpg"
                alt="A Bhadohi weaver checking knotwork on a rug under construction"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
            <div className="space-y-5 lg:col-span-6">
              <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">Inside the Loom Houses</span>
              <h2 id="artisans-craft-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                A Tradition of Mastery
              </h2>
              <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
                Our loom houses are clean, well-lit spaces where weaving families work to hand-painted naksha maps, row by row and knot by knot. A single rug can pass through the hands of carders, spinners, dyers, weavers, washers and shearers before it is judged finished — each pair of hands leaving a tolerance the next must respect.
              </p>
              <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed">
                That chain of skill is what a machine cannot reproduce. It is why no two Sukla rugs are exactly alike, and why we call the artisan an equal partner in global luxury rather than a step in a supply chain.
              </p>
            </div>
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* Pull quote */}
          <section aria-label="Weaving philosophy" className="max-w-3xl mx-auto text-center">
            <blockquote className="font-serif italic text-xl md:text-2xl text-[var(--sukla-charcoal)]/85 leading-relaxed">
              &quot;Weaving is a language of rhythm. Every knot tied is a continuation of our ancestors&apos; memory.&quot;
            </blockquote>
          </section>

          <SectionRule className="my-16 md:my-20" />

          {/* Ethics */}
          <section aria-labelledby="artisans-ethics-heading" className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-3">
              <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">Our Responsibility to the Loom</span>
              <h2 id="artisans-ethics-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                Craft Carried Fairly
              </h2>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <li className="space-y-2 border-t border-[var(--sukla-muted-border)] pt-5">
                <h3 className="heading text-lg text-[var(--sukla-charcoal)]">Fair work, fair wages</h3>
                <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                  Weaving families earn fair living wages with health support, and their artisanal autonomy is respected in how each rug is planned and paced.
                </p>
              </li>
              <li className="space-y-2 border-t border-[var(--sukla-muted-border)] pt-5">
                <h3 className="heading text-lg text-[var(--sukla-charcoal)]">Zero child labor</h3>
                <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                  We guarantee zero child labor on every loom we work with, and treat the artisan as an equal partner in global luxury.
                </p>
              </li>
            </ul>
          </section>

          {/* Closing CTA */}
          <section className="text-center space-y-6 pt-16 md:pt-20">
            <h2 className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
              Meet the Hands Behind Your Rug
            </h2>
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed max-w-xl mx-auto">
              Follow a rug from raw fibre to your floor, or read how this family workshop grew out of the carpet city of Bhadohi.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button href="/process" variant="primary" size="lg">
                Explore The Craft Stages
              </Button>
              <Button href="/story" variant="outline" size="lg">
                Read Our Story
              </Button>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}
