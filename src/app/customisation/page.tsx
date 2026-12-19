import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Header } from '@/components/navigation/Header';
import { Footer } from '@/components/layout/Footer';
import { ContactForm } from '@/components/editorial/ContactForm';
import { TradeDesignerContent } from '@/components/editorial/TradeDesignerContent';

export const metadata: Metadata = {
  title: 'Custom Rugs: Made Just for You | SUKLA RUGS',
  description:
    'Fully customizable rugs, designed by you and crafted by our skilled artisans. The process is easy, collaborative, and completely free of extra charges.',
};

/** Owner-supplied stage copy (verbatim) paired with the illustrations in public/images/custom-page. */
const PROCESS_STAGES = [
  {
    title: 'Initial Consultation',
    description:
      "You connect with us, and we discuss your client's specific vision, room requirements, color preferences, and budget to lay the right foundation.",
    image: '/images/custom-page/grid1.jpg',
    alt: 'Illustration of a woman on a sofa with a laptop, describing the rug she has in mind'
  },
  {
    title: 'Design & Visualization',
    description:
      'Our design team creates tailored rug patterns and color palettes based on your inputs and shares them with you for final approval.',
    image: '/images/custom-page/grid2.jpg',
    alt: 'Illustration of designers sketching a rug pattern at a table with colour drafts and a finished sample'
  },
  {
    title: 'Crafting & Weaving',
    description:
      'Master artisans bring the approved design to life on the loom, weaving each detail with precision and craftsmanship.',
    image: '/images/custom-page/grid3.jpg',
    alt: 'Illustration of two artisans weaving a rug by hand on a wooden loom'
  },
  {
    title: 'Quality Inspection & Delivery',
    description:
      'After thorough quality checks, the finished custom rug is safely packaged and delivered directly to your client’s doorstep.',
    image: '/images/custom-page/grid4.jpg',
    alt: 'Illustration of a courier delivering a rolled rug to a smiling customer, and the rug unrolled in her living room'
  }
] as const;

export default function CustomisationPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--sukla-cream)]">
      <Header />

      <main className="flex-1">
        {/* Owner-supplied craft video above the intro section, looping with its
            audio audible. Hero-style overlay text sits at the bottom of the
            video band, matching the home hero design language. */}
        <section aria-labelledby="customisation-hero-heading" className="relative bg-[var(--sukla-charcoal)]">
          <video
            src="/images/custom-page/customrug7-fast.mp4"
            poster="/images/custom-page/grid1.jpg"
            loop
            playsInline
            autoPlay
            muted
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            className="h-[52svh] w-full object-cover md:h-[62svh]"
          />

          {/* Bottom fade — legibility on any video frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
          />

          {/* Overlay text — top on mobile, vertically centred on desktop */}
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center md:items-center">
            <div className="w-full px-5 md:px-12 xl:px-16 text-center md:text-left">
              <h1
                id="customisation-hero-heading"
                className="font-[family-name:var(--font-montserrat)] text-[clamp(1.2rem,2.8vw,3.2rem)] leading-[1.15] font-light uppercase tracking-normal text-white whitespace-nowrap md:whitespace-normal"
              >
                Your Rug, Your Vision
              </h1>
              <p className="mt-2 md:mt-3 font-sans text-xs md:text-sm text-white/75 leading-relaxed">
                Designed with you. Handcrafted by artisans in Bhadohi.
              </p>
            </div>
          </div>
        </section>

        {/* Intro: editorial centred break matching the brand storytelling style. */}
        <section className="bg-[var(--sukla-ivory)] border-b border-[var(--sukla-muted-border)] py-10 md:py-16">
          <div className="editorial-container max-w-3xl mx-auto text-center space-y-5">
            <span className="block text-xs uppercase tracking-[0.3em] text-[var(--sukla-terracotta)] font-sans">
              Made to Your Measure
            </span>
            <h2 className="display-lg text-3xl sm:text-4xl md:text-5xl text-[var(--sukla-charcoal)] leading-tight">
              Custom Rugs, Made Just for You
            </h2>
            <p className="font-[family-name:var(--font-montserrat)] text-sm md:text-base text-[var(--sukla-taupe-text)] tracking-[0.06em] uppercase">
              Create Your Dream Rug with Sukla Rugs
            </p>
            <div className="w-10 h-px bg-[var(--sukla-terracotta)] mx-auto" aria-hidden="true" />
            <p className="font-sans text-sm md:text-base text-[var(--sukla-charcoal)]/75 leading-relaxed max-w-xl mx-auto">
              At Sukla Rugs, we believe a home should reflect the people who live in it. Every rug we customise is
              designed with you and handcrafted by our skilled artisans in Bhadohi. Whether you arrive with a clear
              vision or only an idea, our team will guide you through each step. The process is simple and
              collaborative, and there are no extra charges for customisation.
            </p>
          </div>
        </section>

        {/* Process: the four stages as cards (image on top, then eyebrow, title, description).
            One column on mobile, 2x2 from sm, a single row of four from lg. */}
        <section className="py-10 md:py-14" aria-labelledby="customisation-process-heading">
          <div className="editorial-container">
            <h2
              id="customisation-process-heading"
              className="display-lg mb-8 text-center text-2xl sm:text-3xl md:mb-10 md:text-4xl text-[var(--sukla-charcoal)]"
            >
              Our Rug Customization Process
            </h2>

            <ol className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-8">
              {PROCESS_STAGES.map((stage, index) => (
                <li key={stage.title} className="mx-auto flex w-full max-w-sm flex-col gap-4 sm:max-w-none">
                  <figure className="overflow-hidden border border-[var(--sukla-muted-border)] bg-[var(--sukla-ivory)]">
                    <Image
                      src={stage.image}
                      alt={stage.alt}
                      width={1024}
                      height={1024}
                      sizes="(max-width: 640px) 384px, (max-width: 1024px) 45vw, 320px"
                      className="h-auto w-full"
                    />
                  </figure>

                  <div className="space-y-2">
                    <span className="eyebrow block text-xs text-[var(--sukla-terracotta)]">Stage {index + 1}</span>
                    <h3 className="display-lg text-xl md:text-2xl text-[var(--sukla-charcoal)]">{stage.title}</h3>
                    <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                      {stage.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Contact: same enquiry form (Formspree) and Trade Program content as /contact. */}
        <div className="editorial-container max-w-4xl mx-auto py-10 md:py-14">
          <ContactForm>
            <TradeDesignerContent headingAs="h2" showApplication={false} />
          </ContactForm>
        </div>
      </main>

      <Footer />
    </div>
  );
}
