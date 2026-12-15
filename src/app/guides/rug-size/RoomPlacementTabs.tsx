'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Info } from 'lucide-react';

type RoomKey = 'living' | 'bedroom' | 'dining' | 'hallway';

interface PlacementOption {
  size: string;
  rule: string;
  detail: string;
}

interface RoomGuide {
  title: string;
  description: string;
  rule: string;
  image: string;
  imageAlt: string;
  options: PlacementOption[];
}

const ROOM_TABS: { key: RoomKey; label: string }[] = [
  { key: 'living', label: 'Living Room' },
  { key: 'bedroom', label: 'Bedroom' },
  { key: 'dining', label: 'Dining Room' },
  { key: 'hallway', label: 'Entry & Hallways' }
];

const ROOM_GUIDES: Record<RoomKey, RoomGuide> = {
  living: {
    title: 'Living Room Placement',
    description: 'The rug acts as the grounding anchor for your seating arrangement.',
    rule: 'Anchor at least the front legs of every seating piece, and leave 8\u201318 inches of visible floor around the furniture grouping.',
    image: '/images/shopbyroom/living%20room-w1000.webp',
    imageAlt: 'Handcrafted Sukla rug anchoring a living room seating arrangement',
    options: [
      {
        size: "8' x 10'",
        rule: 'Front Legs On',
        detail:
          'All front legs of your sofa and accent chairs rest comfortably on the outer 6-8 inches of the rug. Ideal for medium to large living rooms (12\u2019 x 15\u2019).'
      },
      {
        size: "9' x 12'",
        rule: 'All Legs On',
        detail:
          'The sofa, coffee table, and all accent seating fit entirely within the rug boundary with 8-12 inches of rug extending beyond furniture backs. Ideal for spacious open-plan rooms.'
      },
      {
        size: "6' x 9'",
        rule: 'Coffee Table Only',
        detail:
          'Only the coffee table sits on the rug while seating floats outside. Best suited for compact apartments or defined seating nooks.'
      }
    ]
  },
  bedroom: {
    title: 'Bedroom Placement',
    description: 'Create warm, luxurious landing zones barefoot each morning.',
    rule: 'Extend the rug 18\u201324 inches beyond the sides and foot of the bed so your first steps each morning land on wool.',
    image: '/images/shopbyroom/bedroom-w1000.webp',
    imageAlt: 'Sukla rug placed under a bed to frame a bedroom landing zone',
    options: [
      {
        size: "8' x 10'",
        rule: 'Queen Bed Frame',
        detail:
          'Position perpendicular under the bottom two-thirds of a Queen bed, leaving 24-36 inches of plush wool rug flanking both sides.'
      },
      {
        size: "9' x 12'",
        rule: 'King Bed Frame',
        detail:
          'Extends under King bed frame and nightstands, providing a grand 3-foot perimeter around the entire bed base.'
      },
      {
        size: "3' x 10' (Pair)",
        rule: 'Flanking Runners',
        detail:
          'Place twin runners along both sides of the bed if you prefer leaving exposed hardwood floors under the bed frame.'
      }
    ]
  },
  dining: {
    title: 'Dining Room Placement',
    description: 'Ensure chairs remain on the rug even when pulled out for dining.',
    rule: 'Add at least 24 inches of rug beyond every table edge so pulled-back chairs never catch on the rug border.',
    image: '/images/shopbyroom/dining-w1000.webp',
    imageAlt: 'Sukla rug sized so dining chairs stay on the rug when pulled out',
    options: [
      {
        size: "8' x 10'",
        rule: '6-Seater Table',
        detail:
          'Allows at least 24 inches of rug space extending beyond all table edges so chair legs stay flat when guests sit down.'
      },
      {
        size: "9' x 12'",
        rule: '8-10 Seater Table',
        detail:
          'Generous perimeter accommodating large dining tables with end armchairs without catching chair legs on edges.'
      },
      {
        size: "6' Round",
        rule: '4-Seater Pedestal',
        detail:
          'A round rug under a pedestal table keeps chair legs moving freely in any direction and softens square breakfast rooms.'
      }
    ]
  },
  hallway: {
    title: 'Entryway & Hallway Placement',
    description: 'Runners and rounds that guide movement and frame first impressions.',
    rule: 'Leave 4\u20136 inches of floor visible on each side of a runner, and keep both ends clear of door swings.',
    image: '/images/shopbyroom/hallway-w1000.webp',
    imageAlt: 'Sukla runner rug guiding the length of a hallway',
    options: [
      {
        size: "2'6\" x 8'",
        rule: 'Classic Corridor',
        detail:
          'The standard runner proportion: it centres the walkway, ends 12\u201318 inches short of the hallway walls, and keeps doors opening freely.'
      },
      {
        size: "3' x 10'",
        rule: 'Wide Foyer',
        detail:
          'For entries wider than five feet or open corridors. Pairs naturally with a console table against the wall.'
      },
      {
        size: "2' x 6'",
        rule: 'Bedside or Kitchen',
        detail:
          'A short runner fits alongside a bed, a galley kitchen run, or a landing between flights of stairs.'
      }
    ]
  }
};

/** Plan-view diagram of the active room so the rule is readable at a glance. */
const RoomDiagram: React.FC<{ room: RoomKey; label: string }> = ({ room, label }) => {
  const rugFill = 'var(--sukla-sand)';
  const furnitureFill = 'var(--sukla-ivory)';
  const stroke = 'var(--sukla-charcoal)';
  const textProps = { fill: stroke, fontSize: 9, fontFamily: 'inherit', textAnchor: 'middle' as const };

  return (
    <svg viewBox="0 0 220 160" role="img" aria-label={label} className="w-full h-auto">
      {/* Dimension guides shared by every room */}
      <line x1="30" y1="10" x2="190" y2="10" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="30" y1="6" x2="30" y2="14" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="190" y1="6" x2="190" y2="14" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <text x="110" y="7" {...textProps}>
        Width
      </text>
      <line x1="14" y1="20" x2="14" y2="140" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="10" y1="20" x2="18" y2="20" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="10" y1="140" x2="18" y2="140" stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <text x="26" y="84" transform="rotate(-90 26 84)" {...textProps}>
        Length
      </text>

      {room === 'living' && (
        <>
          <rect x="30" y="20" width="160" height="120" rx="3" fill={rugFill} stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <rect x="60" y="32" width="100" height="22" rx="6" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="92" y="78" width="36" height="20" rx="3" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="44" y="70" width="18" height="18" rx="4" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="158" y="70" width="18" height="18" rx="4" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </>
      )}

      {room === 'bedroom' && (
        <>
          <rect x="30" y="20" width="160" height="120" rx="3" fill={rugFill} stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <rect x="70" y="34" width="80" height="66" rx="4" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="76" y="40" width="30" height="10" rx="2" fill={rugFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="114" y="40" width="30" height="10" rx="2" fill={rugFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="48" y="34" width="16" height="16" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="156" y="34" width="16" height="16" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </>
      )}

      {room === 'dining' && (
        <>
          <rect x="30" y="20" width="160" height="120" rx="3" fill={rugFill} stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <rect x="75" y="58" width="70" height="44" rx="4" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="84" y="44" width="14" height="10" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="122" y="44" width="14" height="10" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="84" y="106" width="14" height="10" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="122" y="106" width="14" height="10" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="58" y="72" width="10" height="16" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <rect x="152" y="72" width="10" height="16" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </>
      )}

      {room === 'hallway' && (
        <>
          <line x1="60" y1="20" x2="60" y2="140" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          <line x1="160" y1="20" x2="160" y2="140" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          <rect x="88" y="28" width="44" height="112" rx="3" fill={rugFill} stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <rect x="78" y="6" width="64" height="10" rx="2" fill={furnitureFill} stroke={stroke} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <text x="110" y="152" {...textProps}>
            Runner
          </text>
        </>
      )}
    </svg>
  );
};

export const RoomPlacementTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState<RoomKey>('living');
  const activeGuide = ROOM_GUIDES[activeTab];

  return (
    <section aria-labelledby="room-placement-heading" className="space-y-8">
      <h2 id="room-placement-heading" className="sr-only">
        Room-by-room rug placement standards
      </h2>

      <div
        role="tablist"
        aria-label="Rug placement by room"
        className="flex justify-center border-b border-[var(--sukla-muted-border)] text-xs font-sans uppercase tracking-widest gap-2 sm:gap-4 overflow-x-auto"
      >
        {ROOM_TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            id={`room-tab-${tab.key}`}
            aria-selected={activeTab === tab.key}
            aria-controls="room-tab-panel"
            tabIndex={activeTab === tab.key ? 0 : -1}
            onClick={() => setActiveTab(tab.key)}
            onKeyDown={(event) => {
              const index = ROOM_TABS.findIndex((entry) => entry.key === activeTab);
              if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
                event.preventDefault();
                const offset = event.key === 'ArrowRight' ? 1 : -1;
                const next = ROOM_TABS[(index + offset + ROOM_TABS.length) % ROOM_TABS.length];
                setActiveTab(next.key);
              }
            }}
            className={`pb-4 px-4 sm:px-6 font-semibold border-b-2 transition-all whitespace-nowrap ${
              activeTab === tab.key
                ? 'border-[var(--sukla-charcoal)] text-[var(--sukla-charcoal)]'
                : 'border-transparent text-[var(--sukla-taupe-text)] hover:text-[var(--sukla-charcoal)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id="room-tab-panel"
        role="tabpanel"
        aria-labelledby={`room-tab-${activeTab}`}
        className="space-y-8 bg-[var(--sukla-cream)] border border-[var(--sukla-muted-border)] p-6 sm:p-10 md:p-12 shadow-subtle"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-start">
          <div className="relative aspect-[3/4] md:aspect-[4/5] w-full overflow-hidden bg-[var(--sukla-sand)]">
            <Image
              src={activeGuide.image}
              alt={activeGuide.imageAlt}
              fill
              unoptimized
              sizes="(max-width: 767px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <h3 className="display-lg text-2xl text-[var(--sukla-charcoal)]">{activeGuide.title}</h3>
              <p className="font-sans text-sm text-[var(--sukla-charcoal)]/75 leading-relaxed">
                {activeGuide.description}
              </p>
            </div>

            <p className="text-xs font-sans text-[var(--sukla-charcoal)]/85 leading-relaxed border-l-2 border-[var(--sukla-terracotta)] pl-4">
              {activeGuide.rule}
            </p>

            <div className="bg-[var(--sukla-ivory)] border border-[var(--sukla-muted-border)] p-4 sm:p-6">
              <RoomDiagram room={activeTab} label={`Plan-view placement diagram for the ${activeGuide.title}`} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {activeGuide.options.map((opt) => (
            <div key={opt.size} className="p-6 bg-[var(--sukla-ivory)] border border-[var(--sukla-muted-border)] space-y-3">
              <span className="nums block text-xl font-semibold text-[var(--sukla-charcoal)]">{opt.size}</span>
              <span className="block text-xs uppercase tracking-wider text-[var(--sukla-terracotta)] font-sans font-semibold">
                {opt.rule}
              </span>
              <p className="text-xs font-sans text-[var(--sukla-charcoal)]/80 leading-relaxed">{opt.detail}</p>
            </div>
          ))}
        </div>

        <div className="p-4 bg-amber-50/60 border border-amber-200 text-xs font-sans text-amber-900 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Designer Tip:</strong> When in doubt, scale up! A larger rug makes a room feel expansive, whereas
            an undersized rug shrinks visual perception.
          </span>
        </div>
      </div>
    </section>
  );
};
