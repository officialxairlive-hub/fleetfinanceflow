'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import styles from './ROICalculator.module.css';

const EXPO = [0.16, 1, 0.3, 1];

const PRESETS = [
  { id: 'indie', label: '4 bays', techs: 4, rate: 135, ros: 70 },
  { id: 'fleet', label: '8 bays', techs: 8, rate: 145, ros: 120 },
  { id: 'multi', label: '18 bays', techs: 18, rate: 155, ros: 260 },
];

function LedgerMoney({ value }) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(value);
  const [text, setText] = useState(() => `$${Math.round(value).toLocaleString()}`);

  useMotionValueEvent(mv, 'change', (latest) => {
    setText(`$${Math.round(latest).toLocaleString()}`);
  });

  useEffect(() => {
    if (reduced) {
      mv.set(value);
      setText(`$${Math.round(value).toLocaleString()}`);
      return;
    }
    const ctrl = animate(mv, value, { duration: 0.45, ease: EXPO });
    return () => ctrl.stop();
  }, [value, reduced, mv]);

  return <span>{text}</span>;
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

  const activePreset = PRESETS.find(
    (p) => p.techs === techs && p.rate === laborRate && p.ros === monthlyROs
  )?.id;

  return (
    <section id="margin-ledger" className={styles.section} aria-labelledby="ledger-heading">
      <div className={styles.grainLayer} aria-hidden="true" />

      <div className={styles.container}>
        <motion.div
          className={styles.headerRow}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <h2 id="ledger-heading" className={styles.title}>
            See what unbilled hours cost your shop
          </h2>

          <div className={styles.presets} role="group" aria-label="Shop size presets">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={activePreset === p.id}
                onClick={() => {
                  setTechs(p.techs);
                  setLaborRate(p.rate);
                  setMonthlyROs(p.ros);
                }}
                className={styles.presetBtn}
              >
                {p.label}
              </button>
            ))}
          </div>
        </motion.div>

        <div className={styles.workbench}>
          <motion.div
            className={styles.controlsPlate}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.52, delay: 0.06, ease: EXPO }}
          >
            <div className={styles.sliderBlock}>
              <div className={styles.sliderTop}>
                <label htmlFor="techs-slider" className={styles.sliderLabel}>
                  Technicians on the floor
                </label>
                <span className={styles.sliderReadout}>{techs} techs</span>
              </div>
              <input
                id="techs-slider"
                type="range"
                min="1"
                max="40"
                value={techs}
                onChange={(e) => setTechs(Number(e.target.value))}
                className={styles.caliperSlider}
              />
            </div>

            <div className={styles.sliderBlock}>
              <div className={styles.sliderTop}>
                <label htmlFor="labor-slider" className={styles.sliderLabel}>
                  Shop labor rate
                </label>
                <span className={styles.sliderReadout}>${laborRate}/hr</span>
              </div>
              <input
                id="labor-slider"
                type="range"
                min="80"
                max="250"
                step="5"
                value={laborRate}
                onChange={(e) => setLaborRate(Number(e.target.value))}
                className={styles.caliperSlider}
              />
            </div>

            <div className={styles.sliderBlock}>
              <div className={styles.sliderTop}>
                <label htmlFor="ros-slider" className={styles.sliderLabel}>
                  Monthly repair orders
                </label>
                <span className={styles.sliderReadout}>{monthlyROs} ROs</span>
              </div>
              <input
                id="ros-slider"
                type="range"
                min="20"
                max="400"
                step="10"
                value={monthlyROs}
                onChange={(e) => setMonthlyROs(Number(e.target.value))}
                className={styles.caliperSlider}
              />
            </div>
          </motion.div>

          <motion.div
            className={styles.ledgerSheet}
            initial={reduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.54, delay: 0.14, ease: EXPO }}
          >
            <div className={styles.ledgerHead}>
              <span className={styles.ledgerTitle}>Estimated annual margin protected</span>
              <div className={styles.heroFigure}>
                <LedgerMoney value={totalAnnualRecovered} />
              </div>
            </div>

            <div className={styles.ledgerRows}>
              <div className={styles.ledgerRow}>
                <span>Floor labor recovered monthly</span>
                <strong><LedgerMoney value={lostLaborMonthly} /> CAD</strong>
              </div>
              <div className={styles.ledgerRow}>
                <span>Parts markup locked monthly</span>
                <strong><LedgerMoney value={lostPartsMonthly} /> CAD</strong>
              </div>
              <div className={styles.ledgerRow}>
                <span>Hours saved on the floor</span>
                <strong>{hoursSavedMonthly} hrs / mo</strong>
              </div>
            </div>

            <Link href="/signup" className={styles.ledgerBtn}>
              <span>Claim these margins</span>
              <ArrowRight size={16} strokeWidth={1.75} />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
