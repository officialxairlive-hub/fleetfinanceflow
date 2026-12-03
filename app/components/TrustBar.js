'use client';

import styles from './TrustBar.module.css';

const INTEGRATIONS = [
  { name: 'QuickBooks', role: '2-way ledger sync' },
  { name: 'Stripe', role: 'Direct CAD payouts' },
  { name: 'CARFAX', role: 'VIN & service history' },
  { name: 'Nexpart', role: 'Live parts ordering' },
  { name: 'MOTOR', role: 'Heavy-duty labor times' },
];

export default function TrustBar() {
  return (
    <section className={styles.section} aria-label="Connected shop integrations">
      <div className={styles.container}>
        <p className={styles.label}>Connects with the shop tools you already run</p>
        <div className={styles.grid}>
          {INTEGRATIONS.map((item) => (
            <div key={item.name} className={styles.item}>
              <span className={styles.name}>{item.name}</span>
              <span className={styles.role}>{item.role}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
