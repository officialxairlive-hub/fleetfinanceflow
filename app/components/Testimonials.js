'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import styles from './Testimonials.module.css';

const ROW_ONE = [
  {
    quote: 'The profit tracking alone paid for itself in the first month. I can see margins on every job before it closes.',
    name: 'Mike Torres',
    role: 'Owner, Torres Heavy Truck Repair',
  },
  {
    quote: "Our technicians actually log their time now. Two taps on the phone and they're clocked into the job.",
    name: 'Sarah Bennett',
    role: 'Bay Manager, Class 8 diesel shop',
  },
  {
    quote: 'Estimates go out in minutes and customers approve right from their phone. We stopped chasing signatures.',
    name: 'David Chen',
    role: 'Service Writer, Pacific Fleet Services',
  },
  {
    quote: 'Parts costs finally tie back to the repair order. No more guessing markup at invoice time.',
    name: 'Linda Graves',
    role: 'Parts Manager, Heartland Truck and Trailer',
  },
  {
    quote: 'We used to lose an hour a day on paperwork. Now everything flows from estimate to invoice automatically.',
    name: 'Carlos Rivera',
    role: 'Shop Foreman, 15 years on the floor',
  },
];

const ROW_TWO = [
  {
    quote: 'The dashboard shows me exactly which jobs are stuck and why. No more walking the bay to find out.',
    name: 'Angela Park',
    role: 'Operations Lead, multi-bay HD shop',
  },
  {
    quote: 'QuickBooks sync actually works. Friday invoicing went from half a day to twenty minutes.',
    name: 'Robert Walsh',
    role: 'Bookkeeper, diesel and fleet repair',
  },
  {
    quote: 'Fleet customers get clean updates without us doing extra work. It makes us look more professional.',
    name: 'James Okafor',
    role: 'Fleet Account Manager',
  },
  {
    quote: 'Night shift handoffs run smoothly. Every tech sees the same job status when they walk in.',
    name: 'Patricia Nguyen',
    role: 'Night Shift Lead',
  },
  {
    quote: "First shop software that doesn't feel like it was built by someone who never touched a wrench.",
    name: 'Tom Bradley',
    role: 'Owner, Bradley Diesel Service',
  },
];

function MarqueeRow({ items, paused, reverse = false }) {
  const trackItems = [...items, ...items];
  return (
    <div className={styles.marqueeRow}>
      <div
        className={`${styles.marqueeTrack} ${reverse ? styles.reverse : ''} ${paused ? styles.paused : ''}`}
      >
        {trackItems.map((item, idx) => (
          <figure key={`${item.name}-${idx}`} className={styles.card}>
            <blockquote className={styles.quote}>&ldquo;{item.quote}&rdquo;</blockquote>
            <figcaption className={styles.author}>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const [paused, setPaused] = useState(false);

  return (
    <section className={styles.section} id="testimonials">
      <div className={styles.container}>
        <div className={styles.headerRow}>
          <div className={styles.headerText}>
            <p className={styles.sectionTag}>From the shop floor</p>
            <h2 className={styles.title}>Real shops. Real results.</h2>
            <p className={styles.subtitle}>
              Heavy-duty and fleet repair shops use Fleet Finance Flow to run cleaner workflows and
              protect their margins.
            </p>
          </div>
          <button
            type="button"
            className={styles.pauseBtn}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
            <span>{paused ? 'Resume marquee' : 'Pause marquee'}</span>
          </button>
        </div>
      </div>

      <div className={styles.marqueeStage}>
        <MarqueeRow items={ROW_ONE} paused={paused} />
        <MarqueeRow items={ROW_TWO} paused={paused} reverse />
      </div>
    </section>
  );
}
