'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform
} from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  Wrench
} from 'lucide-react';
import styles from './Hero.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const TELEMETRY = [
  { label: 'Billed labor efficiency', value: '96.2%', note: 'vs 68% industry avg' },
  { label: 'Approval turnaround', value: '3.2 min', note: 'via SMS estimate link' },
  { label: 'Default shop rate', value: '$145/hr', note: 'CAD flat-rate billing' },
  { label: 'Parts margin shield', value: '+24.5%', note: 'automated matrix tiers' },
  { label: 'QuickBooks ledger', value: '2-way', note: 'live invoice sync' },
];

const HERO_MODES = [
  { id: 'bay', label: 'Bay Clock', icon: Wrench },
  { id: 'sms', label: 'SMS Approval', icon: Smartphone },
  { id: 'margin', label: 'Profit Guard', icon: TrendingUp },
];

function formatTimer(sec) {
  const h = Math.floor(sec / 3600).toString().padStart(2, '0');
  const m = Math.floor((sec % 3600) / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function Hero() {
  const reduced = useReducedMotion();
  const [mode, setMode] = useState('bay');
  const [clockRunning, setClockRunning] = useState(true);
  const [seconds, setSeconds] = useState(8078); // 02:14:38
  const [approved, setApproved] = useState(false);

  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : 70]);
  const deckY = useTransform(scrollY, [0, 700], [0, reduced ? 0 : -24]);

  useEffect(() => {
    if (!clockRunning || reduced) return;
    const id = window.setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [clockRunning, reduced]);

  const billableValue = ((seconds / 3600) * 145).toFixed(2);

  return (
    <section className={styles.hero}>
      <motion.div className={styles.bgWrapper} style={{ y: bgY }} aria-hidden="true">
        <Image
          src="/images/hero-connected-ecosystem.jpg"
          alt="Heavy-duty repair shop owner, bay technician, and fleet customer connected on one platform"
          fill
          priority
          quality={90}
          className={styles.bgImage}
        />
        <div className={styles.scrim} />
        <div className={styles.gridOverlay} />
        <div className={styles.ambientGlow} />
      </motion.div>

      <div className={styles.inner}>
        {/* Left: Sharp Editorial Narrative + CTAs */}
        <motion.div
          className={styles.textBlock}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EXPO }}
        >
          <div className={styles.contextBadge}>
            <span className={styles.pulseBeacon} aria-hidden="true" />
            <span>Heavy-duty shop profit engine</span>
            <span className={styles.contextVersion}>v3.0 Live</span>
          </div>

          <h1 className={styles.headline}>
            One platform.{' '}
            <span className={styles.headlineAccent}>Three connected perspectives.</span>
          </h1>

          <p className={styles.subline}>
            The owner tracking gross margins in real time, the mechanic clocking repairs in two
            gloved taps, and the fleet dispatcher signing estimates straight from SMS.
          </p>

          <div className={styles.ctas}>
            <Link href="/signup" className={styles.btnPrimary}>
              <span>Start 14-day free trial</span>
              <ArrowRight size={15} />
            </Link>
            <Link href="/bay" className={styles.btnSecondary}>
              <PlayCircle size={15} />
              <span>Launch live demo</span>
            </Link>
          </div>

          <ul className={styles.assurances} aria-label="Trial terms">
            <li><ShieldCheck size={14} /> No credit card required</li>
            <li><Clock size={14} /> Live in 10 minutes</li>
            <li><Sparkles size={14} /> 2-way QuickBooks sync</li>
          </ul>
        </motion.div>

        {/* Right: Interactive Live Ecosystem Deck */}
        <motion.div
          className={styles.deckColumn}
          style={{ y: deckY }}
          initial={reduced ? false : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.12, ease: EXPO }}
        >
          <div className={styles.liveDeck}>
            <div className={styles.deckTopBar}>
              <div className={styles.deckStatus}>
                <span className={styles.deckDot} aria-hidden="true" />
                <span>Interactive Floor Preview</span>
              </div>

              <div className={styles.modeTabs} role="tablist" aria-label="Interactive hero workspace views">
                {HERO_MODES.map((m) => {
                  const Icon = m.icon;
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setMode(m.id)}
                      className={`${styles.modeTab} ${active ? styles.modeTabActive : ''}`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-deck-pill"
                          className={styles.modePill}
                          transition={{ type: 'spring', bounce: 0.18, duration: 0.42 }}
                        />
                      )}
                      <Icon size={13} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.deckStage}>
              <AnimatePresence mode="wait">
                {mode === 'bay' && (
                  <motion.div
                    key="bay"
                    className={styles.stageCard}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: EXPO }}
                  >
                    <div className={styles.stageHeader}>
                      <div>
                        <span className={styles.stageTag}>RO-4821 · Bay 04</span>
                        <h2 className={styles.stageTitle}>2023 Freightliner Cascadia</h2>
                      </div>
                      <span className={styles.marginBadge}>68.4% GM Locked</span>
                    </div>

                    <div className={styles.timerPanel}>
                      <div>
                        <span className={styles.timerLabel}>Active technician punch</span>
                        <div className={styles.timerReadout}>{formatTimer(seconds)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setClockRunning((v) => !v)}
                        className={`${styles.clockBtn} ${clockRunning ? styles.clockBtnRunning : ''}`}
                      >
                        {clockRunning ? <Pause size={14} /> : <Play size={14} />}
                        <span>{clockRunning ? 'Pause punch' : 'Resume punch'}</span>
                      </button>
                    </div>

                    <div className={styles.stageMetricsGrid}>
                      <div className={styles.miniStat}>
                        <span>Captured labour</span>
                        <strong>${billableValue} CAD</strong>
                      </div>
                      <div className={styles.miniStat}>
                        <span>Parts matrix markup</span>
                        <strong>+$412.00 CAD</strong>
                      </div>
                    </div>

                    <div className={styles.progressTrackWrap}>
                      <div className={styles.progressLabelRow}>
                        <span>Floor efficiency vs. flat-rate</span>
                        <strong>96.2% billed</strong>
                      </div>
                      <div className={styles.progressTrack}>
                        <motion.div
                          className={styles.progressFill}
                          initial={{ width: '40%' }}
                          animate={{ width: '96.2%' }}
                          transition={{ duration: 0.9, ease: EXPO }}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

                {mode === 'sms' && (
                  <motion.div
                    key="sms"
                    className={styles.stageCard}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: EXPO }}
                  >
                    <div className={styles.stageHeader}>
                      <div>
                        <span className={styles.stageTag}>Fleet Dispatch SMS · EST-1094</span>
                        <h2 className={styles.stageTitle}>Pacific Coast Hauling Ltd.</h2>
                      </div>
                      <span className={styles.smsBadge}>Mobile Sign-Off</span>
                    </div>

                    <div className={styles.smsBreakdown}>
                      <div className={styles.smsRow}>
                        <span>Drive axle slack adjusters &amp; drums (x4)</span>
                        <strong>$1,520.00</strong>
                      </div>
                      <div className={styles.smsRow}>
                        <span>Shop labour (6.5 hrs @ $145/hr)</span>
                        <strong>$942.50</strong>
                      </div>
                      <div className={styles.smsTotal}>
                        <span>Estimate Total (GST included)</span>
                        <strong>$2,585.63 CAD</strong>
                      </div>
                    </div>

                    <div className={styles.smsActions}>
                      <button
                        type="button"
                        onClick={() => setApproved((prev) => !prev)}
                        className={`${styles.approveBtn} ${approved ? styles.approveBtnDone : ''}`}
                      >
                        <CheckCircle2 size={16} />
                        <span>
                          {approved ? 'Authorized · Bay 04 Dispatched' : 'Tap to authorize estimate ($2,585)'}
                        </span>
                      </button>
                    </div>
                  </motion.div>
                )}

                {mode === 'margin' && (
                  <motion.div
                    key="margin"
                    className={styles.stageCard}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: EXPO }}
                  >
                    <div className={styles.stageHeader}>
                      <div>
                        <span className={styles.stageTag}>Live Owner Margin Guard</span>
                        <h2 className={styles.stageTitle}>Weekly Floor Telemetry</h2>
                      </div>
                      <span className={styles.marginBadge}>+$3,840 Saved</span>
                    </div>

                    <div className={styles.sparkContainer}>
                      <svg viewBox="0 0 320 96" className={styles.sparkSvg} aria-hidden="true">
                        <defs>
                          <linearGradient id="heroSparkFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.34" />
                            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 80 L48 66 L96 70 L144 46 L192 40 L240 24 L288 18 L320 10 L320 96 L0 96 Z"
                          fill="url(#heroSparkFill)"
                        />
                        <motion.path
                          d="M0 80 L48 66 L96 70 L144 46 L192 40 L240 24 L288 18 L320 10"
                          fill="none"
                          stroke="#60A5FA"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1, ease: EXPO }}
                        />
                      </svg>
                    </div>

                    <div className={styles.stageMetricsGrid}>
                      <div className={styles.miniStat}>
                        <span>Leakage blocked</span>
                        <strong>2.7 hrs / tech / day</strong>
                      </div>
                      <div className={styles.miniStat}>
                        <span>QuickBooks sync</span>
                        <strong>Zero manual entry</strong>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className={styles.deckFooter}>
              <span>Real Supabase ledger · Instant VIN decode</span>
              <Link href="/bay" className={styles.deckLink}>
                Open full Bay Tablet <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Metric Telemetry Ribbon */}
      <div className={styles.ribbonWrap}>
        <div className={styles.ribbon} role="region" aria-label="Key shop metrics">
          {TELEMETRY.map((item, idx) => (
            <motion.div
              key={item.label}
              className={styles.ribbonCell}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 + idx * 0.05, ease: EXPO }}
            >
              <span className={styles.ribbonLabel}>{item.label}</span>
              <span className={styles.ribbonValue}>{item.value}</span>
              <span className={styles.ribbonSub}>{item.note}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
