'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Wrench } from 'lucide-react';
import Logo from './Logo';
import styles from './Footer.module.css';

const EXPO = [0.16, 1, 0.3, 1];

export default function Footer() {
  const reduced = useReducedMotion();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <motion.div
          className={styles.closingBand}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, ease: EXPO }}
        >
          <div className={styles.closingCopy}>
            <h2 className={styles.closingHeadline}>
              Put your shop hours back on every invoice
            </h2>
            <p className={styles.closingSub}>
              14-day free trial with live Bay Tablet and QuickBooks setup.
            </p>
          </div>
          <div className={styles.closingActions}>
            <Link href="/signup" className={styles.primaryBtn}>
              <span>Start 14-day free trial</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
            <Link href="/bay" className={styles.secondaryBtn}>
              <Wrench size={16} strokeWidth={1.75} />
              <span>Open bay tablet</span>
            </Link>
          </div>
        </motion.div>

        <div className={styles.topSection}>
          <div className={styles.brandColumn}>
            <Link href="/" className={styles.logoLink}>
              <Logo showText={true} size="small" inverted={true} />
            </Link>
            <p className={styles.tagline}>Built for heavy-duty shops that run on grit.</p>
          </div>

          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Product</h3>
            <ul className={styles.linkList}>
              <li><Link href="/#three-views" className={styles.link}>Three views</Link></li>
              <li><Link href="/#margin-ledger" className={styles.link}>Margin ledger</Link></li>
              <li><Link href="/#notes" className={styles.link}>Shop floor notes</Link></li>
              <li><Link href="/#faq" className={styles.link}>Common questions</Link></li>
            </ul>
          </div>

          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Workspace</h3>
            <ul className={styles.linkList}>
              <li><Link href="/dashboard" className={styles.link}>Owner dashboard</Link></li>
              <li><Link href="/bay" className={styles.link}>Bay tablet</Link></li>
              <li><Link href="/portal" className={styles.link}>Fleet customer portal</Link></li>
              <li><Link href="/login" className={styles.link}>Sign in</Link></li>
            </ul>
          </div>

          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Company</h3>
            <ul className={styles.linkList}>
              <li><Link href="/about" className={styles.link}>About us</Link></li>
              <li><Link href="/policy" className={styles.link}>Policy &amp; refund</Link></li>
              <li><Link href="/signup" className={styles.link}>Start 14-day trial</Link></li>
              <li><a href="mailto:support@fleetfinanceflow.com" className={styles.link}>support@fleetfinanceflow.com</a></li>
            </ul>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.copyright}>&copy; {new Date().getFullYear()} Fleet Finance Flow</p>
          <p className={styles.credit}>Made for the shop floor.</p>
        </div>
      </div>
    </footer>
  );
}
