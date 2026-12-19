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
 * Stage media tile for the /process timeline.
 *
 * Scrolling performance contract (eight stage videos exist on this page):
 * - Before a tile is near the viewport it renders ONLY the local poster image
 *   (lazy next/image), so no HTMLMediaElement, metadata request or decode
 *   exists for offscreen stages.
 * - When the tile enters the 150%-rootMargin approach zone, the video element
 *   mounts, loads and starts playing; leaving the viewport pauses it. The
 *   element stays mounted afterwards to avoid reload churn on repeat scrolls.
 * - Videos are muted/looped/playsInline with preload="none"; the poster stays
 *   as the pre-play frame. State is only set from observer callbacks and the
 *   mount effect touches refs, so no setState-in-effect lint pattern is added.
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

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVideoMounted(true);
            const node = videoRef.current;
            if (node) {
              node.load();
              node.play().catch(() => {
                /* Autoplay can be refused until first interaction; the poster stays visible. */
              });
            }
          } else {
            videoRef.current?.pause();
          }
        }
      },
      { rootMargin: '75% 0px', threshold: 0.01 }
    );

    observer.observe(root);
    return () => observer.disconnect();
  }, [video]);

  // Start playback once the element exists after the first approach.
  useEffect(() => {
    if (!videoMounted) {
      return;
    }
    const node = videoRef.current;
    if (node) {
      node.load();
      node.play().catch(() => {
        /* Poster remains visible if playback is refused. */
      });
    }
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
