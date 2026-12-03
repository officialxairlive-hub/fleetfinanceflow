'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import styles from './Navbar.module.css';

const navItems = [
  { label: 'Three views', href: '/#three-views' },
  { label: 'Margin ledger', href: '/#margin-ledger' },
  { label: 'Questions', href: '/#faq' },
  { label: 'About us', href: '/about' },
  { label: 'Policy & refund', href: '/policy' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className={styles.navbar}>
      <div className={styles.container}>
        <Link href="/" className={styles.brandLink}>
          <Logo size="default" showText={true} inverted={false} />
        </Link>

        <nav className={styles.navLinks} aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link key={item.label} href={item.href} className={styles.navLink}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.desktopActions}>
          <Link href="/login" className={styles.signInLink}>
            Sign in
          </Link>
          <Link href="/signup" className={styles.signUpBtn}>
            Start free trial
          </Link>
        </div>

        <button
          type="button"
          className={styles.mobileToggle}
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className={styles.mobileDrawer}>
          <div className={styles.mobileLinks}>
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className={styles.mobileActions}>
            <Link href="/login" className={styles.mobileSignIn} onClick={() => setMobileMenuOpen(false)}>
              Sign in
            </Link>
            <Link href="/signup" className={styles.signUpBtn} onClick={() => setMobileMenuOpen(false)}>
              Start free trial
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
