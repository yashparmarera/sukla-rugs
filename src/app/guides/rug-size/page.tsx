import React from 'react';
import Image from 'next/image';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { Button } from '@/components/ui/Button';
import { RoomPlacementTabs } from '@/app/guides/rug-size/RoomPlacementTabs';
import { HomeCustomSizeCalculator } from '@/components/product/CustomSizeCalculator';
import { whatsappUrl } from '@/lib/contact';
import { CM_PER_FT, CUSTOM_RUG_PRICING } from '@/lib/custom-rug-pricing';
import {
  AlertTriangle,
  XCircle,
  DoorOpen,
  Layers,
  Footprints,
  Layout,
  MessageCircle
} from 'lucide-react';

export const metadata = {
  title: 'Rug Size Guide: Measure Every Room | SUKLA RUGS',
  description:
    'Room-by-room rug placement standards for living rooms, bedrooms, dining rooms and hallways, a standard rug size chart in feet and centimetres, measuring steps, common sizing mistakes, and instant custom-size quotes.'
};

const MEASURE_STEPS = [
  {
    title: 'Tape out the footprint',
    body: 'With painter\u2019s tape, mark the rug outline on the floor 8\u201318 inches beyond the furniture grouping you want to anchor. Live with it for a day before deciding.'
  },
  {
    title: 'Keep the borders even',
    body: 'The exposed floor border should look balanced on all sides of the rug. Equal margins matter more than any single number; a lopsided border reads as a mistake.'
  },
  {
    title: 'Account for movement',
    body: 'Check every door swing, drawer pull and walking path around the taped outline. Dining chairs need 24 inches of pull-out room; doors must clear the rug edge and pile height.'
  },
  {
    title: 'Record both units',
    body: 'Note the final width and length in feet and inches, and in centimetres. Our workshop weaves to either unit, and stock sizes are listed in both below.'
  }
];

const COMMON_MISTAKES = [
  {
    icon: AlertTriangle,
    title: 'Buying too small',
    body: 'An undersized rug floats alone and visually shrinks the room. If a size is close, take the larger one \u2014 the rug should gather the furniture, not hide between it.'
  },
  {
    icon: Layout,
    title: 'Rugging wall to wall',
    body: 'Except for stair runners, a rug should sit inside the room\u2019s furniture footprint with visible floor around it. Pushing it against every wall reads as fitted carpet.'
  },
  {
    icon: XCircle,
    title: 'Forgetting chair pull-out',
    body: 'A dining rug sized to the table alone traps chair legs on the border the moment guests sit down. Always measure to the fully pulled chair position, then add the table\u2019s edge overhang.'
  },
  {
    icon: DoorOpen,
    title: 'Blocking door swings',
    body: 'In entries and hallways, check that doors open fully over the rug\u2019s pile and that the runner\u2019s ends sit clear of every arc and pivot.'
  },
  {
    icon: Layers,
    title: 'Skipping the rug pad',
    body: 'A pad cut about one inch smaller than the rug keeps it flat, extends the weave\u2019s life and stops slipping on smooth floors.'
  },
  {
    icon: Footprints,
    title: 'One rug for every zone',
    body: 'In open-plan homes, define zones with separate rugs rather than one carpet under everything. Keep the spacing between rugs consistent, and let each zone have its own anchor.'
  }
];

const AREA_BEST_FOR: Record<string, string> = {
  '4x6': 'Entryways, small reading nooks, twin beds',
  '5x8': 'Compact living rooms, full beds, coffee-table placement',
  '6x9': 'Small sofas, queen beds, four-seat dining',
  '8x10': 'Most living rooms, six-seat dining tables',
  '9x12': 'Sectional sofas, king beds, eight-seat dining',
  '10x14': 'Open-plan spaces and oversized furniture groupings'
};

const RUNNER_BEST_FOR: Record<string, string> = {
  '2x6': 'Bedside, galley kitchens, short landings',
  '2.5x7': 'Standard hallways and corridors',
  '2.5x8': 'Longer hallways and kitchen runs',
  '2.5x10': 'Extended corridors, double-vanity bathrooms',
  '2.5x12': 'Full-length corridors, wide foyers',
  '3x10': 'Wide foyers and open hallways'
};

interface SizeRow {
  sizeFt: string;
  sizeCm: string;
  areaSqFt: string;
  bestFor: string;
}

const feetLabel = (value: number): string => String(value);

const toRow = (bestFor: Record<string, string>) => (entry: { widthFt: number; lengthFt: number }): SizeRow => ({
  sizeFt: `${feetLabel(entry.widthFt)}' x ${feetLabel(entry.lengthFt)}'`,
  sizeCm: `${Math.round(entry.widthFt * CM_PER_FT)} x ${Math.round(entry.lengthFt * CM_PER_FT)} cm`,
  areaSqFt: `${Math.round(entry.widthFt * entry.lengthFt)} sq ft`,
  bestFor: bestFor[`${entry.widthFt}x${entry.lengthFt}`] ?? ''
});

const AREA_ROWS = CUSTOM_RUG_PRICING['hand-knotted'].area.map(toRow(AREA_BEST_FOR));
const RUNNER_ROWS = CUSTOM_RUG_PRICING['hand-knotted'].runner.map(toRow(RUNNER_BEST_FOR));

export default function RugSizeGuidePage() {
  const leadTime = CUSTOM_RUG_PRICING['hand-knotted'].leadTime;

  return (
    <div className="flex flex-col min-h-screen bg-[var(--sukla-ivory)]">
      <Header />

      <main className="flex-1 py-16 md:py-24">
        <div className="editorial-container max-w-5xl mx-auto space-y-16 md:space-y-20">

          <div className="text-center space-y-4">
            <KnotGlyph size="md" className="text-[var(--sukla-terracotta)]" />
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--sukla-taupe-text)] font-sans block">
              Architectural Dimensioning
            </span>
            <h1 className="display-lg text-3xl sm:text-4xl md:text-5xl text-[var(--sukla-charcoal)]">
              Interactive Rug Size Guide
            </h1>
            <p className="font-sans text-base md:text-lg text-[var(--sukla-charcoal)]/75 max-w-2xl mx-auto leading-relaxed">
              Selecting the ideal proportions is essential for spatial harmony. Work through our room placement
              standards, standard size chart and measuring method below &mdash; then weave exactly what you measured.
            </p>
          </div>

          <RoomPlacementTabs />

          <section aria-labelledby="measure-heading" className="space-y-8">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--sukla-taupe-text)] font-sans block">
                Measuring Method
              </span>
              <h2 id="measure-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                How to Measure for a Rug
              </h2>
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                Four steps with painter&rsquo;s tape turn guesswork into an exact order. Trace the outline before you
                buy; every Sukla rug is woven to the dimensions you settle on.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--sukla-sand)]">
                <Image
                  src="/images/BTS/bts-1.jpg"
                  alt="Weaver at the Sukla workshop checking a rug under construction on the loom"
                  fill
                  unoptimized
                  sizes="(max-width: 767px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              <ol className="space-y-5">
                {MEASURE_STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4 items-start">
                    <span className="nums shrink-0 w-8 h-8 flex items-center justify-center border border-[var(--sukla-charcoal)] text-sm text-[var(--sukla-charcoal)]">
                      {index + 1}
                    </span>
                    <div className="space-y-1">
                      <h3 className="heading text-base text-[var(--sukla-charcoal)]">{step.title}</h3>
                      <p className="text-xs font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section aria-labelledby="size-chart-heading" className="space-y-8 bg-[var(--sukla-cream)] border border-[var(--sukla-muted-border)] p-6 sm:p-10 shadow-subtle">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--sukla-taupe-text)] font-sans block">
                Reference Chart
              </span>
              <h2 id="size-chart-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                Standard Rug Sizes
              </h2>
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                The sizes our workshop prices and weaves as standard, in both feet and centimetres. Anything between
                these sizes is a custom order through the calculator below.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse bg-[var(--sukla-ivory)] border border-[var(--sukla-muted-border)]">
                <caption className="sr-only">
                  Standard Sukla rug sizes with centimetre equivalents, area, and the rooms each size suits
                </caption>
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-[var(--sukla-taupe-text)] font-sans">
                    <th scope="col" className="px-4 py-3 border-b border-[var(--sukla-muted-border)]">Size</th>
                    <th scope="col" className="px-4 py-3 border-b border-[var(--sukla-muted-border)]">Approx. cm</th>
                    <th scope="col" className="px-4 py-3 border-b border-[var(--sukla-muted-border)]">Area</th>
                    <th scope="col" className="px-4 py-3 border-b border-[var(--sukla-muted-border)]">Best suited for</th>
                  </tr>
                </thead>
                <tbody className="nums text-sm text-[var(--sukla-charcoal)]/90">
                  {AREA_ROWS.map((row) => (
                    <tr key={row.sizeFt} className="border-b border-[var(--sukla-muted-border)]/60">
                      <th scope="row" className="px-4 py-3 text-left font-semibold whitespace-nowrap">{row.sizeFt}</th>
                      <td className="px-4 py-3">{row.sizeCm}</td>
                      <td className="px-4 py-3">{row.areaSqFt}</td>
                      <td className="px-4 py-3 font-sans text-xs leading-relaxed">{row.bestFor}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="col" colSpan={4} className="px-4 py-3 text-left text-xs uppercase tracking-[0.2em] text-[var(--sukla-terracotta)] font-sans border-b border-[var(--sukla-muted-border)]">
                      Runners
                    </th>
                  </tr>
                  {RUNNER_ROWS.map((row) => (
                    <tr key={row.sizeFt} className="border-b border-[var(--sukla-muted-border)]/60">
                      <th scope="row" className="px-4 py-3 text-left font-semibold whitespace-nowrap">{row.sizeFt}</th>
                      <td className="px-4 py-3">{row.sizeCm}</td>
                      <td className="px-4 py-3">{row.areaSqFt}</td>
                      <td className="px-4 py-3 font-sans text-xs leading-relaxed">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="mistakes-heading" className="space-y-8">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--sukla-taupe-text)] font-sans block">
                Troubleshooting
              </span>
              <h2 id="mistakes-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                Common Sizing Mistakes
              </h2>
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                The six placement errors we correct most often in design consultations, and how to avoid each one.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {COMMON_MISTAKES.map((mistake) => (
                <div key={mistake.title} className="p-6 bg-[var(--sukla-cream)] border border-[var(--sukla-muted-border)] space-y-3">
                  <mistake.icon className="w-6 h-6 text-[var(--sukla-terracotta)]" aria-hidden="true" />
                  <h3 className="heading text-base text-[var(--sukla-charcoal)]">{mistake.title}</h3>
                  <p className="text-xs font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">{mistake.body}</p>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="custom-heading" className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 md:items-start border-t border-[var(--sukla-muted-border)] pt-10 md:pt-14">
            <div className="space-y-5">
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--sukla-taupe-text)] font-sans block">
                Made to Your Measure
              </span>
              <h2 id="custom-heading" className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                Between Sizes? Weave Exactly What You Measured
              </h2>
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                Rooms rarely match a stock chart. Every Sukla rug is woven to order by our artisans in Bhadohi, so an
                unusual footprint is not a compromise: enter your dimensions for an instant estimate in Hand Knotted,
                Hand Tufted, Jute / Flat Weave or Hand Loom, then confirm the details with our team on WhatsApp. Lead
                time is {leadTime}.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button href="/custom-rugs" variant="outline" size="md">
                  Explore Custom Rugs
                </Button>
                <a
                  href={whatsappUrl("Hi Sukla Rugs, I'd like help choosing the right rug size for my room.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 font-sans text-xs underline underline-offset-4 text-[var(--sukla-terracotta)] hover:text-[var(--sukla-terracotta-dark)] focus:outline-none focus:ring-1 focus:ring-[var(--sukla-charcoal)] px-2 py-3"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Ask our team (opens WhatsApp)
                </a>
              </div>
            </div>

            <HomeCustomSizeCalculator />
          </section>

          <div className="flex flex-wrap justify-center gap-3 border-t border-[var(--sukla-muted-border)] pt-10">
            <Button href="/shop" variant="primary" size="lg">
              Shop All Sizes in Stock
            </Button>
            <Button href="/guides/rug-care" variant="outline" size="lg">
              Read the Rug Care Guide
            </Button>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
