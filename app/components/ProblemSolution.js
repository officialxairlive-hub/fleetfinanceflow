'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Clock, Smartphone, PackageCheck, Receipt, ArrowRight, Minus, Plus } from 'lucide-react';
import styles from './ProblemSolution.module.css';

const BOTTLENECKS = [
  {
    id: 'labor',
    icon: Clock,
    title: 'Unbilled bay labor',
    metric: '96.2% billed',
    beforeLabel: 'Paper logs',
    beforeStat: '5.0 / 8.0 hrs',
    beforeCopy: 'Techs work 8 hours on the floor, but only 5 make it onto the invoice due to lost paper logs.',
    afterLabel: '2-tap bay clock-in',
    afterStat: '7.7 / 8.0 hrs',
    afterCopy: '2-tap bay clock-in binds every technician minute directly to the open repair order.',
    delta: '+2.7 hrs recovered per tech / day',
  },
  {
    id: 'approvals',
    icon: Smartphone,
    title: 'Estimate approval stalls',
    metric: '3.2 min sign-off',
    beforeLabel: 'Phone tag',
    beforeStat: '4.5 hrs wait',
    beforeCopy: 'Trucks sit burning valuable bay space for hours while writers play phone tag with dispatchers.',
    afterLabel: '1-click SMS link',
    afterStat: '3.2 min wait',
    afterCopy: 'Instant 1-click SMS estimate links with photo proof for rapid digital customer authorization.',
    delta: '+2.1 extra bay turns per week',
  },
  {
    id: 'parts',
    icon: PackageCheck,
    title: 'Parts & core margin bleed',
    metric: '+24.5% shield',
    beforeLabel: 'Manual pricing',
    beforeStat: '18% margin leak',
    beforeCopy: 'Parts invoiced below markup matrix and lost core returns drain thousands in monthly profit.',
    afterLabel: 'Matrix & core lock',
    afterStat: '+24.5% markup',
    afterCopy: 'Automated matrix pricing and core tracking lock in your gross margins before job completion.',
    delta: 'Zero missed core credits',
  },
  {
    id: 'quickbooks',
    icon: Receipt,
    title: 'QuickBooks re-entry lag',
    metric: '0 double entry',
    beforeLabel: 'Friday backlog',
    beforeStat: '4.5 hrs / week',
    beforeCopy: 'Friday bookkeeping backlog manually re-typing paper repair orders and invoices.',
    afterLabel: '2-way live sync',
    afterStat: 'Instant sync',
    afterCopy: '1-click invoice generation with seamless 2-way live sync for ledgers, invoices, and payments.',
    delta: '100% reconciled as jobs close',
  },
];

export default function ProblemSolution() {
  const [selectedId, setSelectedId] = useState('labor');
  const shouldReduceMotion = useReducedMotion();
  const active = BOTTLENECKS.find((b) => b.id === selectedId) || BOTTLENECKS[0];

  return (
    <section className={styles.section} id="how-it-works">
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.sectionTag}>Profit leak protection</p>
          <h2 className={styles.title}>Stop margin leakage before the job closes</h2>
          <p className={styles.subtitle}>
            Four shop bottlenecks that quietly drain gross profit, and the workflow record that fixes each one.
          </p>
        </div>

        <div className={styles.workbench}>
          {/* Left: Selectable bottlenecks */}
          <div className={styles.selectorCol} role="tablist" aria-label="Shop profit leaks">
            {BOTTLENECKS.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={styles.selectorBtn}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className={styles.selectorLeft}>
                    <Icon size={16} strokeWidth={1.5} className={styles.selectorIcon} />
                    <span className={styles.selectorTitle}>{item.title}</span>
                  </span>
                  <span className={styles.selectorMetric}>{item.metric}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Console Diff Panel */}
          <div className={styles.diffCol}>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                className={styles.diffPanel}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className={styles.diffHeader}>
                  <span>{active.title}</span>
                  <span className={styles.diffDelta}>{active.delta}</span>
                </div>

                <div className={styles.diffRowBad}>
                  <div className={styles.diffMarkerBad} aria-hidden="true">
                    <Minus size={14} strokeWidth={2} />
                  </div>
                  <div className={styles.diffBody}>
                    <div className={styles.diffMeta}>
                      <span>{active.beforeLabel}</span>
                      <span className={styles.diffNumBad}>{active.beforeStat}</span>
                    </div>
                    <p>{active.beforeCopy}</p>
                  </div>
                </div>

                <div className={styles.diffRowGood}>
                  <div className={styles.diffMarkerGood} aria-hidden="true">
                    <Plus size={14} strokeWidth={2} />
                  </div>
                  <div className={styles.diffBody}>
                    <div className={styles.diffMeta}>
                      <span>{active.afterLabel}</span>
                      <span className={styles.diffNumGood}>{active.afterStat}</span>
                    </div>
                    <p>{active.afterCopy}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className={styles.calloutBar}>
          <div>
            <h3>Stop guessing your shop&apos;s profitability at month-end</h3>
            <p>
              See exact labor hours, parts markups, and job margins while the truck is still on the lift.
            </p>
          </div>
          <Link href="/signup" className={styles.calloutBtn}>
            <span>Test your shop free</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
