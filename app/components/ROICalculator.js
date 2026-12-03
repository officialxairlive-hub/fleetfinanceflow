'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import styles from './ROICalculator.module.css';

export default function ROICalculator() {
  const [techs, setTechs] = useState(8);
  const [laborRate, setLaborRate] = useState(145);
  const [monthlyROs, setMonthlyROs] = useState(120);

  const lostLaborMonthly = techs * 3.5 * laborRate;
  const lostPartsMonthly = monthlyROs * 35;
  const totalMonthlyRecovered = Math.round(lostLaborMonthly + lostPartsMonthly);
  const totalAnnualRecovered = totalMonthlyRecovered * 12;
  const hoursSavedMonthly = Math.round(techs * 14);

  return (
    <section id="roi" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.sectionTag}>Profit recovery calculator</p>
          <h2 className={styles.title}>See how much profit your shop is leaking</h2>
          <p className={styles.subtitle}>
            Adjust your technician headcount, shop rate, and monthly repair volume to estimate
            recovered labor and parts margin.
          </p>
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
                <span>1</span>
                <span>20</span>
                <span>40</span>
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
                <span>$80</span>
                <span>$165</span>
                <span>$250</span>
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
                <span>20</span>
                <span>200</span>
                <span>400</span>
              </div>
            </div>
          </div>

          <div className={styles.resultsCol}>
            <div className={styles.primaryReadout}>
              <span className={styles.readoutLabel}>Estimated monthly recovered revenue</span>
              <div className={styles.readoutAmount}>
                ${totalMonthlyRecovered.toLocaleString()}
                <span className={styles.readoutUnit}>/mo</span>
              </div>
            </div>

            <div className={styles.metricsRow}>
              <div className={styles.metricCell}>
                <span className={styles.metricLabel}>Annual profit impact</span>
                <strong className={styles.metricValue}>+${totalAnnualRecovered.toLocaleString()}</strong>
              </div>
              <div className={styles.metricCell}>
                <span className={styles.metricLabel}>Unbilled time recovered</span>
                <strong className={styles.metricValue}>{hoursSavedMonthly} hrs/mo</strong>
              </div>
            </div>

            <Link href="/signup" className={styles.ctaBtn}>
              <span>Recover your profit now</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
