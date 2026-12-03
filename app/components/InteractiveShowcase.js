'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import styles from './InteractiveShowcase.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const PERSPECTIVES = [
  {
    id: 'owner',
    label: 'Owner',
    headline: 'Live bay profitability before the job closes',
    points: [
      'Compare floor time against flat-rate billed hours across every bay',
      'Catch below-target parts margins while the truck is still inside',
      'Sync closed repair orders two ways into QuickBooks',
    ],
    statNumber: '68.4%',
    statLabel: 'Gross margin kept across priced orders',
    image: '/images/dashboard-light.jpg',
    caption: 'Desktop margin ledger displaying open bay hours',
    ctaLabel: 'Open dashboard',
    ctaHref: '/dashboard',
  },
  {
    id: 'mechanic',
    label: 'Mechanic',
    headline: 'Two-tap punches right at the truck bumper',
    points: [
      'Start and pause job timers straight from the bay tablet',
      'Add parts from stock with matrix markup rules locked',
      'Attach brake and CVIP photos directly to the ticket',
    ],
    statNumber: '96.2%',
    statLabel: 'Floor hours captured cleanly on invoices',
    image: '/images/bay-tablet.jpg',
    caption: 'Bay tablet timer built for gloved hands on the floor',
    ctaLabel: 'Launch bay tablet',
    ctaHref: '/bay',
  },
  {
    id: 'customer',
    label: 'Dispatcher',
    headline: 'Approve estimates on mobile in three minutes',
    points: [
      'Send itemized repair breakdowns straight to fleet phones',
      'Inspect floor photos and collect finger authorization fast',
      'Accept card, EFT, or ACH invoice payments without callbacks',
    ],
    statNumber: '3.2 min',
    statLabel: 'Median mobile estimate authorization turn',
    image: '/images/office-setup.jpg',
    caption: 'Fleet portal built for instant estimate sign-off',
    ctaLabel: 'Preview fleet portal',
    ctaHref: '/portal',
  },
];

export default function InteractiveShowcase() {
  const [activeId, setActiveId] = useState('owner');
  const reduced = useReducedMotion();
  const current = PERSPECTIVES.find((p) => p.id === activeId) || PERSPECTIVES[0];

  return (
    <section className={styles.section} id="three-views" aria-labelledby="views-heading">
      <div className={styles.container}>
        <motion.div
          className={styles.topBar}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <h2 id="views-heading" className={styles.title}>
            Three seats, one ledger
          </h2>

          <div className={styles.tablist} role="tablist" aria-label="Shop workspace roles">
            {PERSPECTIVES.map((p) => {
              const selected = p.id === activeId;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  id={`seat-tab-${p.id}`}
                  aria-selected={selected}
                  onClick={() => setActiveId(p.id)}
                  className={`${styles.tabBtn} ${selected ? styles.tabActive : ''}`}
                >
                  {selected && (
                    <motion.span
                      layoutId="landing-seat-pill"
                      className={styles.tabPill}
                      transition={{ type: 'spring', bounce: 0.16, duration: 0.36 }}
                    />
                  )}
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            role="tabpanel"
            aria-labelledby={`seat-tab-${current.id}`}
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: EXPO }}
            className={styles.spread}
          >
            <div className={styles.detailsCol}>
              <h3 className={styles.seatHeadline}>{current.headline}</h3>

              <ul className={styles.pointList}>
                {current.points.map((pt) => (
                  <li key={pt} className={styles.pointRow}>
                    <Check size={16} strokeWidth={2} className={styles.checkIcon} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className={styles.statActionRow}>
                <div className={styles.bareStat}>
                  <strong className={styles.statValue}>{current.statNumber}</strong>
                  <span className={styles.statLabel}>{current.statLabel}</span>
                </div>
                <Link href={current.ctaHref} className={styles.ctaLink}>
                  <span>{current.ctaLabel}</span>
                  <ArrowRight size={16} strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            <div className={styles.mediaCol}>
              <figure className={styles.mediaPlate}>
                <Image
                  src={current.image}
                  alt={current.caption}
                  width={960}
                  height={620}
                  quality={90}
                  className={styles.mediaImg}
                />
              </figure>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
