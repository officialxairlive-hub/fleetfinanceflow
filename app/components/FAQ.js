'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import styles from './FAQ.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const FAQS = [
  {
    q: 'How long does it take to get our shop running?',
    a: 'Most shops are live within one to two hours. Onboarding includes 1-on-1 import of existing fleet units, VINs, parts inventory, and customer accounts.',
    defaultOpen: true,
  },
  {
    q: 'Does Fleet Finance Flow sync with QuickBooks?',
    a: 'Yes. We maintain two-way live synchronization with QuickBooks Online and Desktop so invoices, parts costs, and customer payments post cleanly.',
  },
  {
    q: 'Can mechanics clock in from tablets or phones in the bay?',
    a: 'Yes. The bay tablet view was built for mechanics wearing shop gloves, requiring two taps to punch onto a repair order, request parts, or attach inspection photos.',
  },
  {
    q: 'Can I monitor true profit before the truck leaves?',
    a: 'Yes. Exact technician wage cost, flat-rate billed hours, and parts markup calculate automatically inside each open work order before invoice generation.',
  },
];

export default function FAQ() {
  const reduced = useReducedMotion();

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={styles.grainLayer} aria-hidden="true" />

      <div className={styles.container}>
        <motion.div
          className={styles.headerCol}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, ease: EXPO }}
        >
          <p className={styles.sectionLabel}>Questions</p>
          <h2 id="faq-heading" className={styles.title}>
            Straight answers before you switch
          </h2>
          <p className={styles.subtitle}>
            No per-user seat traps or hidden onboarding fees.
          </p>

          <div className={styles.faqPhotoFrame}>
            <Image
              src="/images/dashboard.jpg"
              alt="Fleet Finance Flow telemetry screen tracking active repair orders"
              width={540}
              height={320}
              className={styles.faqPhoto}
            />
          </div>
        </motion.div>

        <motion.div
          className={styles.accordion}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.52, delay: 0.08, ease: EXPO }}
        >
          {FAQS.map((item) => (
            <details key={item.q} className={styles.item} open={Boolean(item.defaultOpen)}>
              <summary className={styles.summary}>{item.q}</summary>
              <div className={styles.answer}>
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
