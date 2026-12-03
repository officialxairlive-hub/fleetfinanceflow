'use client';

import styles from './FAQ.module.css';

const FAQS = [
  {
    q: 'How long does it take to get our shop up and running?',
    a: 'Most shops are live within 1 to 2 hours. Our team provides free 1-on-1 white-glove onboarding to import your existing fleet units, VINs, parts inventory, and customer accounts.',
    defaultOpen: true,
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
  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.sectionTag}>Common questions</p>
          <h2 id="faq-heading" className={styles.title}>Everything you need to know</h2>
          <p className={styles.subtitle}>Straightforward answers for shop owners and fleet managers.</p>
        </div>

        <div className={styles.accordion}>
          {FAQS.map((item) => (
            <details key={item.q} className={styles.item} open={Boolean(item.defaultOpen)}>
              <summary className={styles.summary}>{item.q}</summary>
              <div className={styles.answer}>
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
