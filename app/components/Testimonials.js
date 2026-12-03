'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import styles from './Testimonials.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const NOTES = [
  {
    quote: 'The profit tracking alone paid for itself in the first month. I can see margins on every job before it closes.',
    name: 'Mike Torres',
    shop: 'Torres Heavy Truck Repair',
    image: '/images/hero-truck.jpg',
    alt: 'Commercial tractor rig parked outside heavy repair bays',
  },
  {
    quote: "Our technicians actually log their time now. Two taps on the tablet and they're clocked into the work order.",
    name: 'Sarah Bennett',
    shop: 'Class 8 Diesel Service',
    image: '/images/mobile-app.jpg',
    alt: 'Technician checking job times on a mobile device in the bay',
  },
  {
    quote: 'Estimates go out in minutes and dispatchers approve right from their phone. We stopped chasing callbacks.',
    name: 'David Chen',
    shop: 'Pacific Fleet Services',
    image: '/images/hero-connected-ecosystem.jpg',
    alt: 'Shop owner and dispatcher synced on live work orders',
  },
];

export default function Testimonials() {
  const reduced = useReducedMotion();

  return (
    <section className={styles.section} id="notes" aria-labelledby="notes-heading">
      <div className={styles.container}>
        <motion.h2
          id="notes-heading"
          className={styles.title}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          Built with busy diesel floors
        </motion.h2>

        <div className={styles.cardsGrid}>
          {NOTES.map((item, idx) => (
            <motion.figure
              key={item.name}
              className={styles.noteItem}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: EXPO }}
            >
              <div className={styles.photoBox}>
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={560}
                  height={360}
                  className={styles.shopPhoto}
                />
              </div>

              <blockquote className={styles.quote}>
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className={styles.authorMeta}>
                <strong>{item.name}</strong>
                <span>{item.shop}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
