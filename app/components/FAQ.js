'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Plus } from 'lucide-react';
import styles from './FAQ.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const FAQS = [
  {
    q: 'How long does it take to get our shop up and running?',
    a: 'Most shops are live within 1 to 2 hours. Our team provides free 1-on-1 white-glove onboarding to import your existing fleet units, VINs, parts inventory, and customer accounts.',
  },
  {
    q: 'Does Fleet Finance Flow sync with QuickBooks?',
    a: 'Yes. We provide 2-way live sync with QuickBooks Online and Desktop. Invoices, parts expenses, customer accounts, and payments post automatically without double data entry.',
  },
  {
    q: 'Can technicians easily use it from tablets or phones in the bay?',
    a: 'Yes. The bay technician view was built for mechanics wearing gloves. Two taps to clock into a work order, request parts, and attach inspection photos from any tablet or smartphone.',
  },
  {
    q: 'Are there long-term contracts or per-user lock-ins?',
    a: 'No. Straightforward month-to-month pricing with no long-term contracts and no hidden setup fees. You can cancel or change your plan at any time.',
  },
  {
    q: 'Can I track real profit per repair order before closing?',
    a: 'Yes. Fleet Finance Flow calculates exact technician labor costs, billed flat-rate hours, parts markups, and overall gross margin in real time while the truck is still on the shop floor.',
  },
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);
  const reduced = useReducedMotion();

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <p className={styles.sectionTag}>Common questions</p>
          <h2 id="faq-heading" className={styles.title}>Everything you need to know</h2>
          <p className={styles.subtitle}>Straightforward answers for shop owners and fleet managers.</p>
        </motion.div>

        <div className={styles.accordion}>
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q} className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}>
                <h3 style={{ margin: 0 }}>
                  <button
                    type="button"
                    className={styles.summary}
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <motion.span
                      className={styles.plusIcon}
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.22, ease: EXPO }}
                      aria-hidden="true"
                    >
                      <Plus size={18} />
                    </motion.span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: EXPO }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div className={styles.answer}>
                        <p>{item.a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
