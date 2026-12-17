'use client';

import React, { useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';

/**
 * Hero: one full-viewport video (public/images/Hero Images Without
 * text/5-video.mp4), looping, muted, autoplaying. The still 4.jpg stays as the
 * <video> poster, so the first paint and a stalled connection still show the
 * artwork instead of a black frame. The headline is live text (responsive,
 * selectable, translatable) instead of being baked into the artwork.
 */

const VIDEO_SRC = '/images/Hero%20Images%20Without%20text/5-video.mp4';
const VIDEO_POSTER = '/images/Hero%20Images%20Without%20text/4.jpg';

/** Small label sits this far right of the headline's left edge, in its own em. */
const EYEBROW_INDENT_EM = 0.3;
/** Side bearing of each first letter (G / S), so the label's ink and the
    headline's ink start on exactly the same vertical line. */
const EYEBROW_BEARING = 0.047; // G
const HEADING_BEARING = 0.047; // S

export const Hero: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {
        // Autoplay/play refused (for example a data-saver setting): the poster
        // still carries the hero, so failing quietly is fine.
      });
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const controlButton =
    'flex h-9 w-9 md:h-11 md:w-11 items-center justify-center rounded-full border border-white/70 bg-black/20 text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-[var(--sukla-charcoal)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40';

  return (
    <section className="relative w-full min-h-[100svh] overflow-hidden bg-[var(--sukla-charcoal)]">
      <h1 className="sr-only">Sukla Rugs: Handcrafted Rugs for Every Space</h1>

      {/* Video background, decorative: the headline below carries the message. */}
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        poster={VIDEO_POSTER}
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Phones only: bottom fade for legibility. From tablet up the text sits
          directly on the video, exactly as on the previous artwork slides. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent md:hidden"
      />

      {/* Text, button and control */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-end md:items-center">
        <div className="w-full px-5 pb-10 pt-28 md:px-0 md:pb-0 md:pl-12 xl:pl-16 md:pt-24">
          <div className="max-w-xl md:max-w-none">
            {/* Sizes scale with the viewport to match the artwork: eyebrow
                about 1.45vw, headline about 4.2vw, Montserrat Light, uppercase. */}
            {/* Each line is pulled left by its first letter's side bearing
                (in em, so it scales with the font size). The ink of the label
                and the headline then starts on exactly the same vertical line. */}
            <p
              style={{ marginLeft: `${EYEBROW_INDENT_EM - EYEBROW_BEARING}em` }}
              className="font-[family-name:var(--font-montserrat)] text-[clamp(0.75rem,1.45vw,1.6rem)] font-normal uppercase tracking-[0.02em] leading-none text-white"
            >
              Get 15% off your first rug
            </p>
            <h2
              style={{ marginLeft: `${-HEADING_BEARING}em` }}
              className="mt-2 md:mt-[0.9vw] font-[family-name:var(--font-montserrat)] text-[clamp(1.9rem,4.2vw,5.5rem)] leading-[1.18] font-light uppercase tracking-normal text-white md:max-w-[58vw]"
            >
              Sukla Rugs- Designed for Living
            </h2>

            <div className="pointer-events-auto mt-4 inline-flex flex-col items-center sm:mt-8">
              <Button
                href="/shop"
                variant="secondary"
                size="lg"
                className="rounded-full border! border-white/60! bg-white/15! text-white! backdrop-blur-md px-5! py-2.5! text-[10px]! sm:px-9! sm:py-4! sm:text-xs! hover:border-white! hover:bg-white! hover:text-[var(--sukla-charcoal)]!"
              >
                <span>Explore Collections</span>
                <ArrowRight size={17} strokeWidth={1.7} className="ml-2 h-3.5 w-3.5 sm:ml-3 sm:h-[17px] sm:w-[17px]" />
              </Button>

              <div className="mt-5 flex items-center md:mt-6" role="group" aria-label="Hero video controls">
                <button type="button" onClick={togglePlayback} className={controlButton} aria-label={isPlaying ? 'Pause video' : 'Play video'} title={isPlaying ? 'Pause video' : 'Play video'}>
                  {isPlaying ? <Pause size={15} strokeWidth={1.6} /> : <Play size={15} strokeWidth={1.6} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
