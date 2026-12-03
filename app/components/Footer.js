'use client';

import Link from 'next/link';
import Logo from './Logo';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topSection}>
          <div className={styles.brandColumn}>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <Logo showText={true} size="small" inverted={true} />
            </Link>
            <p className={styles.tagline}>Built for heavy-duty shops that run on grit.</p>
          </div>

          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Product</h3>
            <ul className={styles.linkList}>
              <li><Link href="#how-it-works" className={styles.link}>Profit leak protection</Link></li>
              <li><Link href="#features" className={styles.link}>Three perspectives</Link></li>
              <li><Link href="#capabilities" className={styles.link}>Platform capabilities</Link></li>
              <li><Link href="#roi" className={styles.link}>ROI calculator</Link></li>
            </ul>
          </div>

          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Workspace</h3>
            <ul className={styles.linkList}>
              <li><Link href="/dashboard" className={styles.link}>Owner dashboard</Link></li>
              <li><Link href="/bay" className={styles.link}>Interactive bay tablet</Link></li>
              <li><Link href="/portal" className={styles.link}>Fleet customer portal</Link></li>
              <li><Link href="/login" className={styles.link}>Sign in</Link></li>
            </ul>
          </div>

          <div className={styles.linksColumn}>
            <h3 className={styles.columnTitle}>Get started</h3>
            <ul className={styles.linkList}>
              <li><Link href="/signup" className={styles.link}>Start 14-day free trial</Link></li>
              <li><Link href="#testimonials" className={styles.link}>Shop floor reviews</Link></li>
              <li><Link href="#faq" className={styles.link}>Common questions</Link></li>
              <li><a href="mailto:support@fleetfinanceflow.com" className={styles.link}>Contact support</a></li>
            </ul>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.copyright}>© {new Date().getFullYear()} Fleet Finance Flow. All rights reserved.</p>
          <p className={styles.credit}>Made for the shop floor.</p>
        </div>
      </div>
    </footer>
  );
}
