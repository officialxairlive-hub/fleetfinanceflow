'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, PlayCircle } from 'lucide-react';
import styles from './CTABanner.module.css';

export default function CTABanner() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <div className={styles.panel}>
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
              <li>14-day free trial</li>
              <li>No credit card required</li>
              <li>No contracts</li>
              <li>Free 1-on-1 shop data import</li>
            </ul>
          </div>

          <div className={styles.mediaCol}>
            <div className={styles.imageFrame}>
              <Image
                src="/images/truck-bay.jpg"
                alt="Commercial diesel repair bay operating with Fleet Finance Flow"
                width={560}
                height={380}
                className={styles.image}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
