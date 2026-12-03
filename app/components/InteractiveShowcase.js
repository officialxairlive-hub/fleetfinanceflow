'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Building2, Wrench, Smartphone, Check, ArrowRight, Sparkles } from 'lucide-react';
import styles from './InteractiveShowcase.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const PERSPECTIVES = [
  {
    id: 'owner',
    role: '1. Shop owner',
    icon: Building2,
    tag: 'Live profit & dispatch',
    headline: 'Real-time bay profitability and automatic QuickBooks sync',
    points: [
      'Track live gross profit and labor efficiency by bay while jobs are open',
      'See exact tech floor time vs. billed flat-rate hours with zero leakage',
      'Convert approved work orders to final invoices without double entry',
    ],
    statNumber: '68.4%',
    statLabel: 'Average gross margin locked',
    image: '/images/dashboard-light.jpg',
    caption: 'Owner console tracking live repair order margins and receivables',
    ctaLabel: 'Open Owner Dashboard',
    ctaHref: '/dashboard',
  },
  {
    id: 'mechanic',
    role: '2. Lead mechanic',
    icon: Wrench,
    tag: 'Floor time & parts',
    headline: '2-tap bay tablet time tracking and direct parts requests',
    points: [
      'Clock into repair orders right at the truck bumper without walking to front desk',
      'Request parts from inventory with automated matrix markup rules applied',
      'Attach digital DOT and CVSE inspection photos directly to the work order',
    ],
    statNumber: '96.2%',
    statLabel: 'Billed labor recovery rate',
    image: '/images/bay-tablet.jpg',
    caption: 'Bay tablet view built for gloved hands on the shop floor',
    ctaLabel: 'Launch Live Bay View',
    ctaHref: '/bay',
  },
  {
    id: 'customer',
    role: '3. Fleet customer',
    icon: Smartphone,
    tag: 'SMS sign-off & pay',
    headline: 'Instant mobile estimate approvals and transparent invoicing',
    points: [
      'Send clean SMS links with transparent labor and parts breakdowns',
      'Customer reviews inspection photos and signs with their finger in minutes',
      'Accept credit card, debit, EFT or ACH payments with zero phone tag',
    ],
    statNumber: '3.2 min',
    statLabel: 'Average digital sign-off turnaround',
    image: '/images/office-setup.jpg',
    caption: 'Fleet dispatcher reviewing estimates and approving repairs online',
    ctaLabel: 'Preview Fleet Portal',
    ctaHref: '/portal',
  },
];

export default function InteractiveShowcase() {
  const [activeTab, setActiveTab] = useState(PERSPECTIVES[0].id);
  const reduced = useReducedMotion();
  const current = PERSPECTIVES.find((p) => p.id === activeTab) || PERSPECTIVES[0];

  return (
    <section className={styles.section} id="features" aria-labelledby="showcase-heading">
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <p className={styles.sectionTag}>Live product preview</p>
          <h2 id="showcase-heading" className={styles.title}>
            One connected system. Zero wasted steps.
          </h2>
          <p className={styles.subtitle}>
            Switch between the three live perspectives to see how office margins, bay clocks, and
            fleet approvals stay synchronized automatically.
          </p>
        </motion.div>

        <div className={styles.tablistWrap}>
          <div className={styles.tablist} role="tablist" aria-label="Product perspective views">
            {PERSPECTIVES.map((p) => {
              const Icon = p.icon;
              const isSelected = p.id === activeTab;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  id={`perspective-tab-${p.id}`}
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(p.id)}
                  className={`${styles.tabBtn} ${isSelected ? styles.tabActive : ''}`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="showcase-perspective-pill"
                      className={styles.tabPill}
                      transition={{ type: 'spring', bounce: 0.18, duration: 0.42 }}
                    />
                  )}
                  <Icon size={15} />
                  <span>{p.role}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            role="tabpanel"
            aria-labelledby={`perspective-tab-${current.id}`}
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.34, ease: EXPO }}
            className={styles.stageGrid}
          >
            <div className={styles.infoCol}>
              <span className={styles.infoTag}>
                <Sparkles size={13} />
                {current.tag}
              </span>
              <h3 className={styles.infoHeadline}>{current.headline}</h3>

              <ul className={styles.pointList}>
                {current.points.map((pt) => (
                  <li key={pt} className={styles.pointItem}>
                    <span className={styles.checkIcon}>
                      <Check size={13} strokeWidth={2.5} />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className={styles.statBanner}>
                <div>
                  <span className={styles.statValue}>{current.statNumber}</span>
                  <span className={styles.statLabel}>{current.statLabel}</span>
                </div>
                <Link href={current.ctaHref} className={styles.stageBtn}>
                  <span>{current.ctaLabel}</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div className={styles.mediaCol}>
              <motion.div
                className={styles.deviceWindow}
                whileHover={reduced ? undefined : { y: -4 }}
                transition={{ duration: 0.35, ease: EXPO }}
              >
                <div className={styles.windowChrome}>
                  <span className={styles.chromeDot} />
                  <span className={styles.chromeDot} />
                  <span className={styles.chromeDot} />
                  <span className={styles.chromeTitle}>{current.caption}</span>
                </div>

                <div className={styles.imageWrap}>
                  <Image
                    src={current.image}
                    alt={current.caption}
                    width={840}
                    height={560}
                    quality={90}
                    className={styles.previewImage}
                  />
                  <div className={styles.floatingChip}>
                    <span className={styles.chipPulse} aria-hidden="true" />
                    <span>{current.statNumber} · {current.tag}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
