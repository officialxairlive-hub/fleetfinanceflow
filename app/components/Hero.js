'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Wrench } from 'lucide-react';
import styles from './Hero.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const METRICS = [
  { figure: '96.2%', label: 'Billed labor' },
  { figure: '3.2 min', label: 'SMS approval' },
  { figure: '$145/hr', label: 'Shop baseline' },
];

const LABELS = [
  {
    id: 'brakes',
    title: 'Drive brake drums',
    detail: '4.5 hrs — $1,520 CAD',
    x: '24%',
    y: '68%',
  },
  {
    id: 'dpf',
    title: 'DPF filter regen',
    detail: '2.0 hrs — $680 CAD',
    x: '54%',
    y: '42%',
  },
  {
    id: 'seal',
    title: 'Steer axle hub seal',
    detail: '3.0 hrs — $940 CAD',
    x: '78%',
    y: '66%',
  },
];

const CLOUDS = [
  {
    className: styles.cloudOne,
    viewBox: '0 0 360 120',
    d: 'M44 96 H312 C334 96 348 80 348 62 C348 44 333 30 314 30 C306 14 288 4 268 4 C244 4 224 18 216 36 C204 26 188 20 170 20 C142 20 118 38 112 62 C98 54 78 54 64 62 C44 62 28 76 28 90 C28 94 34 96 44 96 Z',
  },
  {
    className: styles.cloudTwo,
    viewBox: '0 0 320 110',
    d: 'M36 88 H282 C300 88 312 76 312 60 C312 44 298 32 280 32 C270 14 248 4 226 4 C202 4 180 18 172 38 C158 28 138 24 120 28 C98 32 82 48 78 66 C52 64 24 72 24 84 C24 86 28 88 36 88 Z',
  },
  {
    className: styles.cloudThree,
    viewBox: '0 0 280 96',
    d: 'M28 76 H248 C262 76 272 66 272 52 C272 40 260 30 246 30 C236 16 218 8 198 8 C176 8 156 20 148 36 C134 26 114 24 98 30 C82 36 72 48 68 58 C46 58 20 64 20 72 C20 74 24 76 28 76 Z',
  },
  {
    className: styles.cloudFour,
    viewBox: '0 0 320 110',
    d: 'M36 88 H282 C300 88 312 76 312 60 C312 44 298 32 280 32 C270 14 248 4 226 4 C202 4 180 18 172 38 C158 28 138 24 120 28 C98 32 82 48 78 66 C52 64 24 72 24 84 C24 86 28 88 36 88 Z',
  },
  {
    className: styles.cloudFive,
    viewBox: '0 0 280 96',
    d: 'M28 76 H248 C262 76 272 66 272 52 C272 40 260 30 246 30 C236 16 218 8 198 8 C176 8 156 20 148 36 C134 26 114 24 98 30 C82 36 72 48 68 58 C46 58 20 64 20 72 C20 74 24 76 28 76 Z',
  },
];

export default function Hero() {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState('brakes');

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.grainLayer} aria-hidden="true" />

      {/* Soft Drifting 2D Cloud Layer */}
      <div className={styles.cloudStage} aria-hidden="true">
        {CLOUDS.map((cloud, idx) => (
          <svg
            key={idx}
            className={`${styles.cloudItem} ${cloud.className}`}
            viewBox={cloud.viewBox}
            fill="none"
          >
            <path
              d={cloud.d}
              fill="currentColor"
              stroke="rgba(29, 78, 216, 0.12)"
              strokeWidth="1.5"
            />
          </svg>
        ))}
      </div>

      {/* Flowing Cobalt Blue Liquid Wave Texture */}
      <div className={styles.liquidStage} aria-hidden="true">
        <svg className={styles.liquidSvg} viewBox="0 0 1600 720" preserveAspectRatio="none">
          <path
            className={`${styles.liquidLayer} ${styles.liquidDeep}`}
            d="M-200 440 C 140 310, 440 530, 820 380 C 1180 240, 1420 470, 1800 320 L 1800 780 L -200 780 Z"
            fill="currentColor"
          />
          <path
            className={`${styles.liquidLayer} ${styles.liquidMid}`}
            d="M-200 500 C 180 610, 520 350, 900 480 C 1240 590, 1480 390, 1800 470 L 1800 780 L -200 780 Z"
            fill="currentColor"
          />
          <path
            className={`${styles.liquidLayer} ${styles.liquidCrest}`}
            d="M-200 580 C 220 460, 540 650, 920 530 C 1280 420, 1500 610, 1800 510 L 1800 780 L -200 780 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className={styles.inner}>
        {/* Left: Bold typography with generous negative space */}
        <motion.div
          className={styles.copyCol}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EXPO }}
        >
          <h1 id="hero-heading" className={styles.headline}>
            Every hour turned in the bay, billed
          </h1>

          <p className={styles.subline}>
            Live floor time, locked parts markups, and mobile approvals in one heavy-duty shop ledger.
          </p>

          <div className={styles.actions}>
            <Link href="/signup" className={styles.btnPrimary}>
              <span>Start 14-day free trial</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
            <Link href="/bay" className={styles.btnSecondary}>
              <Wrench size={16} strokeWidth={1.75} />
              <span>Open bay tablet</span>
            </Link>
          </div>

          <dl className={styles.metricRow}>
            {METRICS.map((item) => (
              <div key={item.label} className={styles.metricItem}>
                <dt className={styles.metricLabel}>{item.label}</dt>
                <dd className={styles.metricFigure}>{item.figure}</dd>
              </div>
            ))}
          </dl>
        </motion.div>

        {/* Right: One single big garage truck repairing in shop with clean floating labels */}
        <motion.div
          className={styles.visualCol}
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: 0.1, ease: EXPO }}
        >
          <figure className={styles.garageFrame}>
            <Image
              src="/images/truck-bay.jpg"
              alt="Heavy-duty truck undergoing repair inside shop bay with pinned component labels"
              width={1080}
              height={720}
              priority
              quality={90}
              className={styles.garagePhoto}
            />
            <div className={styles.photoScrim} aria-hidden="true" />

            {LABELS.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  aria-pressed={active}
                  className={`${styles.truckLabel} ${active ? styles.truckLabelActive : ''}`}
                  style={{ left: item.x, top: item.y }}
                >
                  <span className={styles.labelDot} aria-hidden="true" />
                  <span className={styles.labelBody}>
                    <span className={styles.labelTitle}>{item.title}</span>
                    {active && <span className={styles.labelDetail}>{item.detail}</span>}
                  </span>
                </button>
              );
            })}
          </figure>
        </motion.div>
      </div>
    </section>
  );
}
