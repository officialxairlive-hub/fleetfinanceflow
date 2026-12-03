'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import styles from './ROICalculator.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const PRESETS = [
  { id: 'indie', label: '4-Tech Bay', techs: 4, rate: 135, ros: 70 },
  { id: 'fleet', label: '8-Tech Fleet', techs: 8, rate: 145, ros: 120 },
  { id: 'multi', label: '18-Tech Multi-Shop', techs: 18, rate: 155, ros: 260 },
];

function RollingCurrency({ value }) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(value);
  const [display, setDisplay] = useState(() => `$${Math.round(value).toLocaleString()}`);

  useMotionValueEvent(mv, 'change', (latest) => {
    setDisplay(`$${Math.round(latest).toLocaleString()}`);
  });

  useEffect(() => {
    if (reduced) {
      mv.set(value);
      setDisplay(`$${Math.round(value).toLocaleString()}`);
      return;
    }
    const ctrl = animate(mv, value, { duration: 0.55, ease: EXPO });
    return () => ctrl.stop();
  }, [value, reduced, mv]);

  return <span>{display}</span>;
}

export default function ROICalculator() {
  const reduced = useReducedMotion();
  const [techs, setTechs] = useState(8);
  const [laborRate, setLaborRate] = useState(145);
  const [monthlyROs, setMonthlyROs] = useState(120);

  const lostLaborMonthly = Math.round(techs * 3.5 * laborRate);
  const lostPartsMonthly = Math.round(monthlyROs * 35);
  const totalMonthlyRecovered = lostLaborMonthly + lostPartsMonthly;
  const totalAnnualRecovered = totalMonthlyRecovered * 12;
  const hoursSavedMonthly = Math.round(techs * 14);
  const laborSharePct = Math.round((lostLaborMonthly / Math.max(1, totalMonthlyRecovered)) * 100);

  const activePreset = PRESETS.find(
    (p) => p.techs === techs && p.rate === laborRate && p.ros === monthlyROs
  )?.id;

  return (
    <section id="roi" className={styles.section}>
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <p className={styles.sectionTag}>Profit recovery calculator</p>
          <h2 className={styles.title}>See how much profit your shop is leaking</h2>
          <p className={styles.subtitle}>
            Adjust your floor size, shop labor rate, and monthly repair volume to model the exact
            revenue recovered by locking bay hours and parts matrix pricing.
          </p>
        </motion.div>

        <div className={styles.presetsBar}>
          <span className={styles.presetLabel}>Quick presets:</span>
          <div className={styles.presetBtns}>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setTechs(p.techs);
                  setLaborRate(p.rate);
                  setMonthlyROs(p.ros);
                }}
                className={`${styles.presetBtn} ${activePreset === p.id ? styles.presetBtnActive : ''}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.workbench}>
          <div className={styles.controlsCol}>
            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <label htmlFor="techs-slider" className={styles.sliderLabel}>Technicians on the floor</label>
                <span className={styles.sliderValue}>{techs} techs</span>
              </div>
              <input
                id="techs-slider"
                type="range"
                min="1"
                max="40"
                value={techs}
                onChange={(e) => setTechs(Number(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderTicks}>
                <span>1 tech</span>
                <span>20 techs</span>
                <span>40 techs</span>
              </div>
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <label htmlFor="labor-slider" className={styles.sliderLabel}>Shop labor rate (CAD)</label>
                <span className={styles.sliderValue}>${laborRate}/hr</span>
              </div>
              <input
                id="labor-slider"
                type="range"
                min="80"
                max="250"
                step="5"
                value={laborRate}
                onChange={(e) => setLaborRate(Number(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderTicks}>
                <span>$80/hr</span>
                <span>$165/hr</span>
                <span>$250/hr</span>
              </div>
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderHeader}>
                <label htmlFor="ros-slider" className={styles.sliderLabel}>Monthly repair orders</label>
                <span className={styles.sliderValue}>{monthlyROs} ROs</span>
              </div>
              <input
                id="ros-slider"
                type="range"
                min="20"
                max="400"
                step="10"
                value={monthlyROs}
                onChange={(e) => setMonthlyROs(Number(e.target.value))}
                className={styles.sliderInput}
              />
              <div className={styles.sliderTicks}>
                <span>20 ROs</span>
                <span>210 ROs</span>
                <span>400 ROs</span>
              </div>
            </div>
          </div>

          {/* Right Animated Recovery Panel */}
          <div className={styles.resultPanel}>
            <div className={styles.resultTop}>
              <span className={styles.resultBadge}>
                <Sparkles size={13} /> Estimated Annual Profit Protected
              </span>
              <div className={styles.bigNumber}>
                <RollingCurrency value={totalAnnualRecovered} />
                <span className={styles.currencySuffix}>/ yr</span>
              </div>
              <p className={styles.monthlySub}>
                <strong><RollingCurrency value={totalMonthlyRecovered} /></strong> recovered every month ·{' '}
                <strong>{hoursSavedMonthly} hrs</strong> billed instead of lost
              </p>
            </div>

            <div className={styles.splitWrap}>
              <div className={styles.splitLabels}>
                <span>Labor Recovery ({laborSharePct}%)</span>
                <span>Parts Matrix Shield ({100 - laborSharePct}%)</span>
              </div>
              <div className={styles.splitTrack}>
                <motion.div
                  className={styles.splitLabor}
                  animate={{ width: `${laborSharePct}%` }}
                  transition={{ duration: 0.4, ease: EXPO }}
                />
              </div>
              <div className={styles.splitNumbers}>
                <span><RollingCurrency value={lostLaborMonthly} />/mo billed labor</span>
                <span><RollingCurrency value={lostPartsMonthly} />/mo parts protection</span>
              </div>
            </div>

            <Link href="/signup" className={styles.resultCta}>
              <span>Claim these margins with a 14-day free trial</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
