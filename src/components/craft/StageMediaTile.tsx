'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

interface StageMediaTileProps {
  image: string;
  /** Title used as the media alt / aria-label. */
  label: string;
  /** When set, renders a looping muted video instead of the still image. */
  video?: string;
  /** Tailwind aspect class for the tile, e.g. 'aspect-[4/3]' or 'aspect-[9/16]'. */
  aspect?: string;
  /** Tailwind width override for the tile (portrait videos render narrower). */
  frameWidth?: string;
}

/**
 * Playback scheduler shared by every stage tile on the page.
 *
 * Why it exists: more than one or two simultaneously playing H.264 streams can
 * exceed an integrated GPU's decode pipeline and fall back to software decode,
 * which stutters scrolling. The page therefore never plays more than
 * MAX_PLAYING stage videos at once. Tiles register themselves in page order;
 * `schedule()` grants the first MAX_PLAYING in-view tiles a play slot and
 * pauses every other mounted video, whether it is near the viewport or merely
 * inside the mount band. Changing MAX_PLAYING to 1 tightens the cap further.
 */
const MAX_PLAYING = 2;

interface TileSlot {
  /** True while the tile is inside the mount/approach band. */
  inBand: boolean;
  requestPlay: () => void;
  pause: () => void;
}

const stageTiles = new Set<TileSlot>();

function scheduleStagePlayback(): void {
  let slots = MAX_PLAYING;
  for (const tile of stageTiles) {
    if (tile.inBand && slots > 0) {
      slots -= 1;
      tile.requestPlay();
    } else {
      tile.pause();
    }
  }
}

/**
 * Stage media tile for the /process timeline.
 *
 * Scrolling performance contract (eight stage videos exist on this page):
 * - Far from the viewport a tile renders ONLY the local poster image (lazy
 *   next/image): no HTMLMediaElement, no metadata request, no decoder slot.
 * - Inside the approach band the video element mounts; the shared scheduler
 *   decides whether it may play (at most MAX_PLAYING at any moment) and
 *   pauses it otherwise. Leaving the band unmounts the element again, so its
 *   decoder slot and buffered data are released instead of idled.
 * - Videos are muted/looped/playsInline with preload="none"; the poster stays
 *   as the pre-play frame. State is only set from observer callbacks, so no
 *   setState-in-effect lint pattern is added.
 * - Tiles without a video remain plain optimized images.
 */
export const StageMediaTile: React.FC<StageMediaTileProps> = ({
  image,
  label,
  video,
  aspect,
  frameWidth
}) => {
  const tileRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoMounted, setVideoMounted] = useState(false);

  useEffect(() => {
    const root = tileRef.current;
    if (!root || !video) {
      return;
    }

    const slot: TileSlot = {
      inBand: false,
      requestPlay: () => {
        const node = videoRef.current;
        if (node) {
          node.load();
          node.play().catch(() => {
            /* Autoplay can be refused until first interaction; the poster stays visible. */
          });
        }
      },
      pause: () => {
        videoRef.current?.pause();
      }
    };
    stageTiles.add(slot);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          slot.inBand = entry.isIntersecting;
          if (entry.isIntersecting) {
            setVideoMounted(true);
          } else {
            // Far outside the approach band: drop the element entirely so its
            // decoder slot and buffer are released, not merely paused.
            setVideoMounted(false);
          }
        }
        scheduleStagePlayback();
      },
      { rootMargin: '100% 0px', threshold: 0.01 }
    );

    observer.observe(root);
    return () => {
      stageTiles.delete(slot);
      observer.disconnect();
      scheduleStagePlayback();
    };
  }, [video]);

  // After the element mounts, let the scheduler decide promptly whether this
  // tile holds one of the play slots.
  useEffect(() => {
    if (!videoMounted) {
      return;
    }
    scheduleStagePlayback();
  }, [videoMounted]);

  return (
    <div
      ref={tileRef}
      className={`relative ${aspect ?? 'aspect-[4/3]'} ${frameWidth ?? 'w-full'} bg-[var(--sukla-sand)] border border-[var(--sukla-muted-border)] overflow-hidden shadow-subtle`}
    >
      {video && videoMounted ? (
        <video
          ref={videoRef}
          src={video}
          poster={image}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-label={label}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Image
          src={image}
          alt={label}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover"
        />
      )}
    </div>
  );
};
