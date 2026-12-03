'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import styles from './TrustBar.module.css';

const INTEGRATIONS = [
  { name: 'QuickBooks Online', role: '2-way ledger sync' },
  { name: 'Stripe Connect', role: 'Direct CAD payouts' },
  { name: 'CARFAX Service', role: 'VIN & repair history' },
  { name: 'Nexpart Multi-Seller', role: 'Live parts ordering' },
  { name: 'MOTOR Heavy Duty', role: 'Standard labor times' },
  { name: 'CVIP & DOT Digital', role: 'Compliance sign-off' },
];

export default function TrustBar() {
  const [paused, setPaused] = useState(false);
  const track = [...INTEGRATIONS, ...INTEGRATIONS];

  return (
    <section className={styles.section} aria-label="Connected shop integrations">
      <div className={styles.container}>
        <div className={styles.topRow}>
          <p className={styles.label}>Connects directly with the tools your shop already runs</p>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume integration marquee' : 'Pause integration marquee'}
            className={styles.pauseBtn}
          >
            {paused ? <Play size={11} /> : <Pause size={11} />}
            <span>{paused ? 'Play' : 'Pause'}</span>
          </button>
        </div>

        <div className={styles.marqueeWrap}>
          <div className={`${styles.marqueeTrack} ${paused ? styles.paused : ''}`}>
            {track.map((item, idx) => (
              <div key={`${item.name}-${idx}`} className={styles.chip}>
                <span className={styles.dot} aria-hidden="true" />
                <strong className={styles.name}>{item.name}</strong>
                <span className={styles.role}>{item.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
