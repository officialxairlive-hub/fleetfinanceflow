'use client';

import { motion, useReducedMotion } from 'motion/react';
import { FileCheck2, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';
import styles from './PolicyRefund.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const POLICIES = [
  {
    icon: Wallet,
    title: '14-day full-access trial',
    body: 'Start with zero credit card upfront. Set up bays, punch time cards, and send sample invoices before you commit a dollar.',
  },
  {
    icon: RefreshCw,
    title: '30-day 100% refund policy',
    body: 'If Fleet Finance Flow does not fit your shop within 30 days of your first paid charge, email support@fleetfinanceflow.com for a full refund with zero fees.',
  },
  {
    icon: FileCheck2,
    title: 'Cancel anytime, zero contracts',
    body: 'All plans run strictly month-to-month. Stop renewal anytime from your settings panel without sales calls, lock-ins, or early termination charges.',
  },
  {
    icon: ShieldCheck,
    title: 'Your shop data stays yours',
    body: 'Customer directories, VIN histories, supplier markups, and work-order photos belong exclusively to your shop and remain exportable in CSV and PDF anytime.',
  },
];

export default function PolicyRefund() {
  const reduced = useReducedMotion();

  return (
    <section id="policy" className={styles.section} aria-labelledby="policy-heading">
      <div className={styles.grainLayer} aria-hidden="true" />

      <div className={styles.container}>
        <motion.div
          className={styles.headerRow}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, ease: EXPO }}
        >
          <div>
            <p className={styles.sectionLabel}>Policy &amp; refund terms</p>
            <h2 id="policy-heading" className={styles.title}>
              Clear billing rules and zero lock-ins
            </h2>
          </div>
          <p className={styles.lead}>
            Plain-spoken trial, cancellation, refund, and shop data terms written so owners never
            read fine print alone.
          </p>
        </motion.div>

        <div className={styles.policyGrid}>
          {POLICIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                className={styles.policyCard}
                initial={reduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, delay: idx * 0.06, ease: EXPO }}
              >
                <div className={styles.cardTop}>
                  <span className={styles.iconBox}>
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                </div>
                <p className={styles.cardBody}>{item.body}</p>
              </motion.article>
            );
          })}
        </div>

        <div className={styles.contactStrip}>
          <span>Questions about billing, prorations, or data deletion?</span>
          <a href="mailto:support@fleetfinanceflow.com" className={styles.contactLink}>
            support@fleetfinanceflow.com
          </a>
        </div>
      </div>
    </section>
  );
}
