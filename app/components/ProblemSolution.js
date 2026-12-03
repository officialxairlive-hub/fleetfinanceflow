'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Clock, Smartphone, PackageCheck, Receipt, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import styles from './ProblemSolution.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const BOTTLENECKS = [
  {
    id: 'labor',
    icon: Clock,
    title: 'Unbilled bay labor',
    metric: '96.2% billed',
    beforeLabel: 'Paper time cards',
    beforeStat: '5.0 / 8.0 hrs',
    beforePct: 62,
    beforeCopy: 'Techs work 8 hours on the floor, but only 5 make it onto the invoice due to lost paper logs.',
    afterLabel: '2-tap bay clock-in',
    afterStat: '7.7 / 8.0 hrs',
    afterPct: 96,
    afterCopy: '2-tap bay clock-in binds every technician minute directly to the open repair order.',
    delta: '+2.7 hrs recovered per tech / day',
  },
  {
    id: 'approvals',
    icon: Smartphone,
    title: 'Estimate approval stalls',
    metric: '3.2 min sign-off',
    beforeLabel: 'Voicemail phone tag',
    beforeStat: '4.5 hrs bay stall',
    beforePct: 24,
    beforeCopy: 'Trucks sit burning valuable bay space for hours while writers play phone tag with dispatchers.',
    afterLabel: '1-click SMS estimate',
    afterStat: '3.2 min sign-off',
    afterPct: 94,
    afterCopy: 'Instant 1-click SMS estimate links with photo proof for rapid digital customer authorization.',
    delta: '+2.1 extra bay turns per week',
  },
  {
    id: 'parts',
    icon: PackageCheck,
    title: 'Parts & core margin bleed',
    metric: '+24.5% shield',
    beforeLabel: 'Manual spreadsheet markup',
    beforeStat: '18% margin leak',
    beforePct: 48,
    beforeCopy: 'Parts invoiced below markup matrix and lost core returns drain thousands in monthly profit.',
    afterLabel: 'Automated matrix & core lock',
    afterStat: '+24.5% markup locked',
    afterPct: 92,
    afterCopy: 'Automated matrix pricing and core tracking lock in your gross margins before job completion.',
    delta: 'Zero missed core credits',
  },
  {
    id: 'quickbooks',
    icon: Receipt,
    title: 'QuickBooks re-entry lag',
    metric: '0 double entry',
    beforeLabel: 'Friday bookkeeping backlog',
    beforeStat: '4.5 hrs / week wasted',
    beforePct: 35,
    beforeCopy: 'Friday bookkeeping backlog manually re-typing paper repair orders and invoices.',
    afterLabel: '2-way live ledger sync',
    afterStat: 'Instant reconciliation',
    afterPct: 100,
    afterCopy: '1-click invoice generation with seamless 2-way live sync for ledgers, invoices, and payments.',
    delta: '100% reconciled as jobs close',
  },
];

export default function ProblemSolution() {
  const [selectedId, setSelectedId] = useState('labor');
  const reduced = useReducedMotion();
  const active = BOTTLENECKS.find((b) => b.id === selectedId) || BOTTLENECKS[0];

  return (
    <section className={styles.section} id="how-it-works">
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <p className={styles.sectionTag}>Profit leak protection</p>
          <h2 className={styles.title}>Stop margin leakage before the job closes</h2>
          <p className={styles.subtitle}>
            Inspect the four heavy-duty shop bottlenecks draining gross margin and see how live
            telemetry locks revenue back on the repair order.
          </p>
        </motion.div>

        <div className={styles.workbench}>
          {/* Left: Selectable bottlenecks */}
          <div className={styles.selectorCol} role="tablist" aria-label="Shop profit leaks">
            {BOTTLENECKS.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`${styles.selectorBtn} ${isSelected ? styles.selectorActive : ''}`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="bottleneck-rail"
                      className={styles.selectorRail}
                      transition={{ type: 'spring', bounce: 0.16, duration: 0.38 }}
                    />
                  )}
                  <div className={styles.selectorIcon}>
                    <Icon size={17} />
                  </div>
                  <div className={styles.selectorCopy}>
                    <span className={styles.selectorIndex}>0{idx + 1}</span>
                    <strong className={styles.selectorTitle}>{item.title}</strong>
                  </div>
                  <span className={styles.selectorMetric}>{item.metric}</span>
                </button>
              );
            })}
          </div>

          {/* Right: Live Before / After Comparison Workbench */}
          <div className={styles.comparePanel}>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.26, ease: EXPO }}
                className={styles.compareGrid}
              >
                <div className={styles.beforeCard}>
                  <div className={styles.cardTop}>
                    <span className={styles.badgeBad}>
                      <AlertCircle size={13} /> Before · {active.beforeLabel}
                    </span>
                    <strong className={styles.statBad}>{active.beforeStat}</strong>
                  </div>
                  <p className={styles.cardCopy}>{active.beforeCopy}</p>
                  <div className={styles.barWrap}>
                    <div className={styles.barLabel}>
                      <span>Captured Efficiency</span>
                      <span>{active.beforePct}%</span>
                    </div>
                    <div className={styles.barTrack}>
                      <motion.div
                        className={styles.barFillBad}
                        initial={{ width: 0 }}
                        animate={{ width: `${active.beforePct}%` }}
                        transition={{ duration: 0.65, ease: EXPO }}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.afterCard}>
                  <div className={styles.cardTop}>
                    <span className={styles.badgeGood}>
                      <CheckCircle2 size={13} /> With Fleet Finance Flow · {active.afterLabel}
                    </span>
                    <strong className={styles.statGood}>{active.afterStat}</strong>
                  </div>
                  <p className={styles.cardCopy}>{active.afterCopy}</p>
                  <div className={styles.barWrap}>
                    <div className={styles.barLabel}>
                      <span>Captured Efficiency</span>
                      <span>{active.afterPct}%</span>
                    </div>
                    <div className={styles.barTrack}>
                      <motion.div
                        className={styles.barFillGood}
                        initial={{ width: 0 }}
                        animate={{ width: `${active.afterPct}%` }}
                        transition={{ duration: 0.72, delay: 0.08, ease: EXPO }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className={styles.compareFooter}>
              <div className={styles.deltaPill}>
                <span>Net Floor Recovery:</span>
                <strong>{active.delta}</strong>
              </div>
              <Link href="/signup" className={styles.compareCta}>
                <span>Start blocking margin leaks</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
