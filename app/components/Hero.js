'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, PlayCircle } from 'lucide-react';
import styles from './Hero.module.css';

const TELEMETRY = [
  { label: 'Billed labor efficiency', value: '96.2%', note: 'vs 68% industry avg' },
  { label: 'Approval turnaround', value: '3.2 min', note: 'via SMS estimate link' },
  { label: 'Default shop rate', value: '$145/hr', note: 'CAD flat-rate billing' },
  { label: 'Parts margin shield', value: '+24.5%', note: 'automated matrix tiers' },
  { label: 'QuickBooks ledger', value: '2-way', note: 'live invoice sync' },
];

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className={styles.hero}>
      <div className={styles.bgWrapper} aria-hidden="true">
        <Image
          src="/images/hero-connected-ecosystem.jpg"
          alt="Heavy-duty repair shop owner, bay technician, and fleet customer connected on one platform"
          fill
          priority
          quality={90}
          className={styles.bgImage}
        />
        <div className={styles.scrim} />
      </div>

      <div className={styles.inner}>
        <motion.div
          className={styles.textBlock}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className={styles.contextLine}>Heavy-duty shop management software</p>
          <h1 className={styles.headline}>
            One platform. Three connected perspectives.
          </h1>
          <p className={styles.subline}>
            The shop owner tracking margins on desktop, the mechanic clocking time in the bay, and
            the fleet customer approving estimates on mobile.
          </p>

          <div className={styles.ctas}>
            <Link href="/signup" className={styles.btnPrimary}>
              <span>Start 14-day free trial</span>
              <ArrowRight size={15} />
            </Link>
            <Link href="/bay" className={styles.btnSecondary}>
              <PlayCircle size={15} />
              <span>Launch live demo</span>
            </Link>
          </div>

          <ul className={styles.assurances} aria-label="Trial terms">
            <li>No credit card required</li>
            <li>Live in 10 minutes</li>
            <li>2-way QuickBooks sync</li>
          </ul>
        </motion.div>
      </div>

      <div className={styles.ribbonWrap}>
        <div className={styles.ribbon} role="region" aria-label="Key shop metrics">
          {TELEMETRY.map((item) => (
            <div key={item.label} className={styles.ribbonCell}>
              <span className={styles.ribbonLabel}>{item.label}</span>
              <span className={styles.ribbonValue}>{item.value}</span>
              <span className={styles.ribbonSub}>{item.note}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
