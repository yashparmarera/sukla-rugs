import React from 'react';
import Image from 'next/image';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { KnotGlyph } from '@/components/ui/KnotGlyph';
import { SectionRule } from '@/components/ui/SectionRule';
import { Button } from '@/components/ui/Button';
import { StageMediaTile } from '@/components/craft/StageMediaTile';

export const metadata = {
  title: 'The 9 Craft Stages of Master Knotting | SUKLA RUGS',
  description: 'Trace the journey of a Sukla rug from design development and CAD drafting through raw fiber sourcing, vat dyeing, master hand knotting, shearing, sun washing, and secure worldwide packing and delivery from Bhadohi, UP.'
};

interface Stage {
  num: string;
  title: string;
  subtitle: string;
  description: string;
  /** Optional second paragraph for stages with longer descriptions. */
  descriptionExtra?: string;
  image: string;
  /** Optional: when set, renders a looping muted video instead of the image. */
  video?: string;
  /** Optional Tailwind aspect class override, e.g. 'aspect-[9/16]'. Defaults to 'aspect-[4/3]'. */
  aspect?: string;
  /** Optional Tailwind width/sizing override for the media frame (portrait videos
      render about a third of the column width). Defaults to full column width. */
  frameWidth?: string;
}

const STAGES: Stage[] = [
  {
    num: '01',
    title: 'Fiber Sourcing & Hand-Carding',
    subtitle: 'Selecting Premium New Zealand & Bikaner Raw Wool',
    description: 'Every rug begins with raw fiber selection. We source high-crimp, long-staple New Zealand wool for resilient softness and Bikaner wool for structural elasticity. Fibers are hand-carded using traditional wooden combs to align the natural strands.',
    image: '/videos/craft-1.jpg'
  },
  {
    num: '02',
    title: 'Design & CAD Development',
    subtitle: 'From Creative Brief to Production-Ready CAD',
    description: 'Every exceptional rug begins with a thoughtful design. At Sukla Rugs, we bring creative ideas to life through detailed design development and precise CAD drawings. From selecting patterns, colors, textures, and dimensions to refining every detail, we work closely with our clients to ensure each design reflects their vision.',
    descriptionExtra: 'Our team combines traditional craftsmanship with modern design technology to create customized rug designs that are ready for production. Every detail is carefully considered to achieve the perfect balance of creativity, quality, and craftsmanship.',
    image: '/videos/posters/design-cad.jpg',
    video: '/videos/cad-720.mp4'
  },
  {
    num: '03',
    title: 'Hand-Spinning Raw Yarn',
    subtitle: 'Preserving Organic Texture & Irregular Abrash',
    description: 'Using traditional wooden spinning wheels (charkhas), master spinners convert carded wool into yarn. The subtle variations in twist density are intentional—this organic irregularity creates the prized abrash color tone depth in finished rugs.',
    image: '/videos/posters/dyeing.jpg',
    video: '/videos/dyeing-sukla-720.mp4'
  },
  {
    num: '04',
    title: 'Eco-Friendly Vat Dyeing',
    subtitle: 'Non-Toxic AZO-Free Pigment Ingestion',
    description: 'Yarns are submerged in open copper vats heated over controlled flame. We use non-toxic, eco-certified dyes to achieve rich terracotta, indigo, and olive hues that resist fading across decades of light exposure.',
    image: '/videos/posters/handspinning.jpg',
    video: '/videos/handspinning-raw-yarn-720.mp4'
  },
  {
    num: '05',
    title: 'Loom Warping & Pattern Drafting',
    subtitle: 'Setting the Foundation on Vertical Wooden Looms',
    description: 'Cotton or silk warp threads are stretched under precise tension onto heavy vertical loom frames. Master weavers refer to detailed hand-painted graph maps (Naksha) that dictate knot placement down to individual pixels.',
    image: '/videos/posters/loomwarping.jpg',
    video: '/videos/loomwarping-sukla-720.mp4'
  },
  {
    num: '06',
    title: 'Hand-Knotting & Weaving',
    subtitle: 'Up to 1,200,000 Individually Tied Knots',
    description: 'Sustained over 12 to 16 weeks, master artisans tie each knot by hand, slicing the yarn with a curved weaver’s knife (Chhuri) before packing the row down with a heavy iron comb (Panja).',
    image: '/videos/posters/weaving.jpg',
    video: '/videos/weaving-sukla-720.mp4'
  },
  {
    num: '07',
    title: 'Washing & Natural Sun Drying',
    subtitle: 'Herbal Washing & Sun Bleaching',
    description: 'Freshly cut rugs undergo multiple wash cycles with natural eco-soaps and pure water to release loose fibers and enhance luster. Rugs are then dried flat under the sun on Bhadohi open drying lawns.',
    image: '/videos/posters/washing.jpg',
    video: '/videos/washing-sukla-720.mp4',
    aspect: 'aspect-[9/16]',
    frameWidth: 'w-1/2 mx-auto'
  },
  {
    num: '08',
    title: 'Hand Shearing & Final Quality Check',
    subtitle: 'Precision Sculpting & Edge Binding',
    description: 'Master shears sculpt the pile height to exact millimeter tolerances, carving design outlines for tactile definition. Every selvage edge is hand-bound before receiving the SUKLA RUGS stamp of authenticity.',
    image: '/videos/posters/edgebinding.jpg',
    video: '/videos/craft-7-edgebinding-720.mp4'
  },
  {
    num: '09',
    title: 'Packing & Delivery',
    subtitle: 'Careful Inspection & Worldwide Shipping',
    description: 'Every rug is carefully inspected, securely packed, and prepared with attention to detail to ensure it reaches you in perfect condition. We arrange reliable worldwide shipping, bringing the craftsmanship of Sukla Rugs safely from our weaving floors to your doorstep.',
    image: '/videos/posters/packaging.jpg',
    video: '/videos/packaging-720.mp4'
  }
];

export default function ProcessPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />

      <Image
        src="/images/ourcraftv1.jpg"
        alt="Sukla Rugs artisans at work in Bhadohi"
        width={2400}
        height={1000}
        priority
        sizes="100vw"
        className="block w-full h-auto"
      />

      <main className="flex-1 pt-8 md:pt-10 pb-16 md:pb-24">
        <div className="editorial-container">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-20">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[var(--sukla-terracotta-text)] font-sans">
              <KnotGlyph size="sm" />
              <span>Artisanal Alchemy</span>
            </div>
            <h1 className="display-lg text-3xl sm:text-4xl md:text-5xl text-[var(--sukla-charcoal)]">
              The 9 Stages of Master Knotting
            </h1>
            <p className="font-sans text-base md:text-lg text-[var(--sukla-charcoal)]/75 leading-relaxed">
              A <span className="nums">14</span>-week journey of patience, discipline, and human touch in Bhadohi, Uttar Pradesh.
            </p>
          </div>

          {/* Timeline of Stages: a central spine (left edge on mobile) with a
              numbered disc per stage. Desktop rows alternate media/text either
              side of the spine; each stage is deep-linkable via #stage-NN, and
              videos play only while their tile is on screen. */}
          <div className="relative max-w-6xl mx-auto">
            {/* Spine */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-6 lg:left-1/2 w-px bg-[var(--sukla-muted-border)] -translate-x-1/2"
            />
            <ol className="space-y-16 md:space-y-24">
              {STAGES.map((stage, idx) => (
                <li
                  key={stage.num}
                  id={`stage-${stage.num}`}
                  className="stage-row relative scroll-mt-24 grid grid-cols-1 items-center gap-8 pl-14 lg:grid-cols-2 lg:gap-20 lg:pl-0"
                >
                  {/* Stage number disc on the spine */}
                  <span className="nums absolute left-6 top-0 z-10 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-[var(--sukla-charcoal)] text-xs font-semibold text-white ring-4 ring-white lg:left-1/2 lg:top-1/2 lg:-translate-y-1/2">
                    {stage.num}
                  </span>

                  {/* Media */}
                  <div className={idx % 2 === 1 ? 'lg:order-2' : 'lg:order-1'}>
                    <StageMediaTile
                      image={stage.image}
                      label={stage.title}
                      video={stage.video}
                      aspect={stage.aspect}
                      frameWidth={stage.frameWidth}
                    />
                  </div>

                  {/* Content */}
                  <div
                    className={`space-y-4 ${idx % 2 === 1 ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">
                      Stage <span className="nums">{stage.num}</span>
                    </span>
                    <h2 className="display-lg text-2xl md:text-3xl text-[var(--sukla-charcoal)]">
                      {stage.title}
                    </h2>
                    <h3 className="font-sans text-base text-[var(--sukla-taupe-text)]">
                      {stage.subtitle}
                    </h3>
                    <p className="text-sm font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed max-w-prose">
                      {stage.description}
                    </p>
                    {stage.descriptionExtra && (
                      <p className="text-sm font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed max-w-prose">
                        {stage.descriptionExtra}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <SectionRule className="my-20" />

          {/* Call to action */}
          <div className="text-center max-w-xl mx-auto space-y-6">
            <h3 className="display-lg text-2xl">Experience the Finished Masterpieces</h3>
            <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
              Browse our collections to see how these <span className="nums">9</span> craft stages coalesce into enduring floor textiles.
            </p>
            <Button href="/shop" variant="primary" size="lg">
              Explore Rug Catalogue
            </Button>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
