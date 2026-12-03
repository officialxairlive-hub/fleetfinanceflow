'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import styles from './AboutUs.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const COMMITMENTS = [
  {
    figure: 'Heavy-duty first',
    detail: 'Designed around Class 8 trucks, trailers, VINs, core charges, and fleet billing rather than small retail cars.',
  },
  {
    figure: 'Direct setup',
    detail: 'Every shop receives 1-on-1 data migration for existing trucks, parts stock, and fleet accounts before going live.',
  },
  {
    figure: 'Full ownership',
    detail: 'Your rates, customer records, repair photos, and invoice history stay yours with full CSV and PDF export anytime.',
  },
];

export default function AboutUs() {
  const reduced = useReducedMotion();

  return (
    <section id="about" className={styles.section} aria-labelledby="about-heading">
      <div className={styles.grainLayer} aria-hidden="true" />

      <div className={styles.container}>
        <div className={styles.grid}>
          <motion.div
            className={styles.mediaCol}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EXPO }}
          >
            <figure className={styles.photoPlate}>
              <Image
                src="/images/hero-truck-config.jpg"
                alt="Commercial truck fleet serviced with Fleet Finance Flow"
                width={840}
                height={580}
                quality={90}
                className={styles.photoImg}
              />
            </figure>
          </motion.div>

          <motion.div
            className={styles.copyCol}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.52, delay: 0.08, ease: EXPO }}
          >
            <p className={styles.sectionLabel}>About us</p>
            <h2 id="about-heading" className={styles.title}>
              Built with shop foremen and heavy-duty owners
            </h2>

            <p className={styles.bodyCopy}>
              Fleet Finance Flow started on the repair floor after watching independent diesel shops
              choose between paper clipboards and bloated dealer software built by teams who never
              held a wrench. We build fast, readable shop tools that keep office margins, bay
              clocks, and fleet approvals on a single record.
            </p>

            <dl className={styles.factsList}>
              {COMMITMENTS.map((item) => (
                <div key={item.figure} className={styles.factRow}>
                  <dt className={styles.factTitle}>{item.figure}</dt>
                  <dd className={styles.factDesc}>{item.detail}</dd>
                </div>
              ))}
            </dl>

            <div className={styles.actionRow}>
              <Link href="/signup" className={styles.aboutBtn}>
                <span>Book guided shop onboarding</span>
                <ArrowRight size={16} strokeWidth={1.75} />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
