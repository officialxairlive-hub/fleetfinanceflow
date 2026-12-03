'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, PlayCircle } from 'lucide-react';
import styles from './CTABanner.module.css';

const EXPO = [0.16, 1, 0.3, 1];

export default function CTABanner() {
  const reduced = useReducedMotion();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <motion.div
          className={styles.panel}
          initial={reduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: EXPO }}
        >
          <div className={styles.ambientGlow} aria-hidden="true" />

          <div className={styles.copyCol}>
            <p className={styles.sectionTag}>Start protecting your shop margins</p>
            <h2 className={styles.headline}>Ready to see where your shop is losing money?</h2>
            <p className={styles.subtitle}>
              Start your 14-day free trial to track live bay hours, stop unbilled parts leakage, and
              sync invoices directly with QuickBooks in real time.
            </p>

            <div className={styles.btnGroup}>
              <Link href="/signup" className={styles.primaryBtn}>
                <span>Start 14-day free trial</span>
                <ArrowRight size={15} />
              </Link>
              <Link href="/bay" className={styles.secondaryBtn}>
                <PlayCircle size={15} />
                <span>Launch interactive bay</span>
              </Link>
            </div>

            <ul className={styles.trustList}>
              <li><Check size={13} /> 14-day free trial</li>
              <li><Check size={13} /> No credit card required</li>
              <li><Check size={13} /> No contracts</li>
              <li><Check size={13} /> Free 1-on-1 import</li>
            </ul>
          </div>

          <div className={styles.mediaCol}>
            <motion.div
              className={styles.imageFrame}
              whileHover={reduced ? undefined : { y: -4 }}
              transition={{ duration: 0.35, ease: EXPO }}
            >
              <Image
                src="/images/truck-bay.jpg"
                alt="Commercial diesel repair bay operating with Fleet Finance Flow"
                width={560}
                height={380}
                className={styles.image}
              />
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
