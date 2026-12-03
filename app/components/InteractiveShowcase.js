'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Building2, Wrench, Smartphone, Check, ArrowRight } from 'lucide-react';
import styles from './InteractiveShowcase.module.css';

const PERSPECTIVES = [
  {
    id: 'owner',
    role: '1. Shop owner (office)',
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
  },
  {
    id: 'mechanic',
    role: '2. Lead mechanic (bay)',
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
  },
  {
    id: 'customer',
    role: '3. Fleet customer (mobile)',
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
  },
];

export default function InteractiveShowcase() {
  const [activeTab, setActiveTab] = useState(PERSPECTIVES[0].id);
  const shouldReduceMotion = useReducedMotion();
  const current = PERSPECTIVES.find((p) => p.id === activeTab) || PERSPECTIVES[0];

  return (
    <section className={styles.section} id="features" aria-labelledby="showcase-heading">
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.sectionTag}>Live product preview</p>
          <h2 id="showcase-heading" className={styles.title}>
            One connected system. Zero wasted steps.
          </h2>
          <p className={styles.subtitle}>
            Switch between the three views to see how Fleet Finance Flow connects the office, the
            garage floor, and your fleet customers.
          </p>
        </div>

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
                  className={styles.tabBtn}
                  onClick={() => setActiveTab(p.id)}
                >
                  <Icon size={16} strokeWidth={1.5} />
                  <span>{p.role}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.panelFrame}>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              role="tabpanel"
              aria-labelledby={`perspective-tab-${current.id}`}
              tabIndex={0}
              className={styles.grid}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.detailsCol}>
                <span className={styles.viewTag}>{current.tag}</span>
                <h3 className={styles.viewHeadline}>{current.headline}</h3>

                <ul className={styles.pointsList}>
                  {current.points.map((pt) => (
                    <li key={pt} className={styles.pointItem}>
                      <Check size={15} strokeWidth={1.75} className={styles.checkIcon} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.readingRow}>
                  <span className={styles.readingValue}>{current.statNumber}</span>
                  <span className={styles.readingLabel}>{current.statLabel}</span>
                </div>

                <div className={styles.ctaRow}>
                  <Link href="/signup" className={styles.primaryCta}>
                    <span>Start 14-day free trial</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link href="/bay" className={styles.secondaryCta}>
                    Launch interactive bay
                  </Link>
                </div>
              </div>

              <div className={styles.mediaCol}>
                <figure className={styles.figure}>
                  <div className={styles.imageFrame}>
                    <Image
                      src={current.image}
                      alt={current.headline}
                      width={720}
                      height={460}
                      className={styles.screenImage}
                      priority
                    />
                  </div>
                  <figcaption className={styles.figcaption}>{current.caption}</figcaption>
                </figure>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
