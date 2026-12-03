'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion
} from 'motion/react';
import { supabase } from '../lib/supabaseClient';
import { CorbelGauge } from '@/components/ui/corbel-widgets';
import {
  Wrench,
  Clock,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Package,
  User,
  Plus,
  ArrowUpRight,
  ChevronRight,
  Truck,
  FileText,
  CreditCard,
  Layers,
  Sparkles,
  ExternalLink,
  Search,
  X
} from 'lucide-react';
import styles from './dashboard.module.css';

const CORBEL_EXPO = [0.16, 1, 0.3, 1];

function CountUp({ value, format = (v) => Math.round(v).toLocaleString(), duration = 0.85 }) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(0);
  const fromRef = useRef(0);
  const [text, setText] = useState(() => format(value));

  useMotionValueEvent(mv, 'change', (latest) => {
    setText(format(latest));
  });

  useEffect(() => {
    if (reduced) {
      fromRef.current = value;
      mv.set(value);
      setText(format(value));
      return;
    }
    const ctrl = animate(mv, value, {
      duration,
      ease: CORBEL_EXPO,
      onComplete: () => {
        fromRef.current = value;
      }
    });
    return () => ctrl.stop();
  }, [value, duration, reduced, mv]);

  return <span>{text}</span>;
}

function KpiStageBars({ ratios = [0.45, 0.85, 0.55, 0.72, 0.38, 0.9] }) {
  const reduced = useReducedMotion();
  return (
    <div className={styles.eqBars} aria-hidden="true">
      {ratios.map((h, i) => (
        <motion.span
          key={i}
          className={styles.eqBar}
          initial={reduced ? { scaleY: h } : { scaleY: 0.15 }}
          animate={{ scaleY: h }}
          transition={{ duration: 0.65, delay: 0.06 * i, ease: CORBEL_EXPO }}
          style={{
            height: '26px',
            opacity: i === ratios.length - 1 ? 1 : 0.32 + i * 0.11
          }}
        />
      ))}
    </div>
  );
}

function KpiFloorEqualizer({ activeCount = 0 }) {
  const reduced = useReducedMotion();
  const heights = [0.42, 0.78, 0.54, 0.9, 0.64, 0.82];
  return (
    <div className={styles.eqBars} aria-hidden="true">
      {heights.map((base, i) => (
        <motion.span
          key={i}
          className={styles.eqBar}
          style={{
            height: '24px',
            background: activeCount > 0 ? '#16A34A' : '#94A3B8',
            opacity: 0.45 + (i % 3) * 0.18
          }}
          initial={{ scaleY: base }}
          animate={
            reduced || activeCount === 0
              ? { scaleY: 0.35 }
              : {
                  scaleY: [base * 0.65, Math.min(1, base * 1.15), base * 0.72]
                }
          }
          transition={
            reduced || activeCount === 0
              ? { duration: 0.3 }
              : {
                  duration: 1.4 + i * 0.18,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                  delay: i * 0.08
                }
          }
        />
      ))}
    </div>
  );
}

function KpiRevenueSpark({ points = [18, 28, 24, 38, 34, 48, 56] }) {
  const reduced = useReducedMotion();
  const safe = points.length >= 2 ? points : [12, 22, 18, 30, 42];
  const min = Math.min(...safe);
  const max = Math.max(...safe, min + 1);
  const coords = safe.map((v, idx) => {
    const x = (idx / (safe.length - 1)) * 68 + 2;
    const y = 26 - ((v - min) / (max - min)) * 20;
    return [x, y];
  });
  const d = coords
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const last = coords[coords.length - 1];

  return (
    <svg width="72" height="30" viewBox="0 0 72 30" fill="none" aria-hidden="true">
      <motion.path
        d={d}
        stroke="#1D4ED8"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: CORBEL_EXPO }}
      />
      <motion.circle
        cx={last[0]}
        cy={last[1]}
        r="2.8"
        fill="#1D4ED8"
        initial={reduced ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.65, duration: 0.3, ease: CORBEL_EXPO }}
      />
    </svg>
  );
}

function KpiMarginRing({ pct = 0 }) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, pct || 0));
  const r = 13;
  const c = 2 * Math.PI * r;
  const targetOffset = c - (clamped / 100) * c;

  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r={r} fill="none" stroke="#E4E4E7" strokeWidth="3.2" />
      <motion.circle
        cx="17"
        cy="17"
        r={r}
        fill="none"
        stroke={clamped >= 60 ? '#16A34A' : '#1D4ED8'}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray={c}
        initial={reduced ? { strokeDashoffset: targetOffset } : { strokeDashoffset: c }}
        animate={{ strokeDashoffset: targetOffset }}
        transition={{ duration: 0.95, ease: CORBEL_EXPO }}
        transform="rotate(-90 17 17)"
      />
    </svg>
  );
}

export default function DashboardPage() {
  const [filter, setFilter] = useState('all');
  const [inlineQuery, setInlineQuery] = useState('');
  const [jobs, setJobs] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [parts, setParts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      setIsLoading(true);
      try {
        const [woRes, techRes, invRes, partRes] = await Promise.all([
          supabase.from('work_orders').select('*').order('created_at', { ascending: false }),
          supabase.from('technicians').select('*'),
          supabase.from('invoices').select('*').order('created_at', { ascending: false }),
          supabase.from('parts').select('*').order('part_number', { ascending: true })
        ]);

        const parseArr = (v) => {
          if (Array.isArray(v)) return v;
          try { const p = JSON.parse(v || '[]'); return Array.isArray(p) ? p : []; } catch { return []; }
        };
        const invoiceByWO = Object.fromEntries((invRes.data || []).map((i) => [i.work_order_id, i]));

        // 1. Process Live Work Orders from Supabase
        const loadedJobs = (woRes.data || []).map(wo => {
          const parts = parseArr(wo.parts);
          const labour = parseArr(wo.labour);

          let partsStatus = 'Parts Ready';
          let partsVariant = 'success';
          if (wo.status === 'waiting_parts') {
            partsStatus = 'Pending Parts';
            partsVariant = 'warning';
          }

          // Real financials from the parts[]/labour[] JSON, not the estimated_cost / 65% default.
          const partsCost = parts.reduce((s, p) => s + (parseFloat(p.cost) || 0) * (parseFloat(p.qty) || 1), 0);
          const partsSell = parts.reduce(
            (s, p) => (p.sell == null || p.sell === undefined) ? s : s + (parseFloat(p.sell) || 0) * (parseFloat(p.qty) || 1), 0
          );
          const labourValue = labour.reduce((s, l) => s + (parseFloat(l.hours) || 0) * (parseFloat(l.rate) || 0), 0);
          const revenue = partsSell + labourValue;
          const marginPct = revenue > 0 ? ((revenue - partsCost) / revenue) * 100 : null;

          // Keep the numeric timer for aggregation; only the display copy is formatted.
          const timerSeconds = wo.timer || 0;
          const hours = Math.floor(timerSeconds / 3600);
          const mins = Math.floor((timerSeconds % 3600) / 60);

          const inv = invoiceByWO[wo.id];
          const billedAmount = inv ? (parseFloat(inv.total) || 0) : revenue;

          return {
            ...wo,
            unit: wo.unit_display || 'Commercial Fleet Unit',
            customer: wo.customer_name || 'Fleet Customer',
            issue: wo.complaint || 'Heavy Duty Mechanical Service',
            tech: wo.tech_name || 'Unassigned',
            timerSeconds,
            timer: `${hours.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m`,
            partsStatus,
            partsVariant,
            marginPct,
            margin: marginPct != null ? `${Math.round(marginPct)}%` : '—',
            revenue,
            partsCost,
            billedAmount,
            marginStatus: marginPct == null ? 'na' : (marginPct < 60 ? 'warn' : 'good'),
            billedLabor: `$${billedAmount.toFixed(2)} CAD`,
            clockedLabor: `${(timerSeconds / 3600).toFixed(2)} hrs`
          };
        });
        setJobs(loadedJobs);

        // 2. Process Live Technicians from Supabase
        const loadedTechs = (techRes.data || []).map(t => ({
          ...t,
          activeJob: t.active_job || 'Available',
          status: t.status || 'Active',
          timer: `${Math.floor(t.hours_today || 0)}h 00m`,
          avatar: t.avatar || (t.name || 'TC').slice(0, 2).toUpperCase()
        }));
        setTechnicians(loadedTechs);

        // 3. Process Live Invoices from Supabase
        setInvoices(invRes.data || []);

        // 4. Process Live Parts from Supabase
        setParts(partRes.data || []);
      } catch (err) {
        console.error("Error fetching live dashboard data:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const TERMINAL = ['invoiced', 'paid', 'cancelled'];
  const openJobs = jobs.filter(j => !TERMINAL.includes(j.status));

  const statusFiltered = filter === 'all'
    ? openJobs
    : openJobs.filter((j) => j.status === filter || (filter === 'in_progress' && (j.status === 'repairing' || j.status === 'diagnosing')));

  const q = inlineQuery.trim().toLowerCase();
  const filteredJobs = !q
    ? statusFiltered
    : statusFiltered.filter((j) =>
        (j.id || '').toLowerCase().includes(q) ||
        (j.unit || '').toLowerCase().includes(q) ||
        (j.customer || '').toLowerCase().includes(q) ||
        (j.tech || '').toLowerCase().includes(q) ||
        (j.issue || '').toLowerCase().includes(q)
      );

  // Live Metric Aggregations
  const activeJobsCount = openJobs.length;
  const totalInvoiced = invoices.reduce((sum, i) => sum + (parseFloat(i.total) || 0), 0);
  const totalClocked = jobs.reduce((sum, j) => sum + ((j.timerSeconds || 0) / 3600), 0);
  const activeTechsCount = technicians.filter(t => (t.status || '').toLowerCase() === 'active').length;
  const margins = openJobs.map(j => j.marginPct).filter(m => m != null);
  const avgMargin = margins.length ? margins.reduce((s, m) => s + m, 0) / margins.length : null;

  // Live Sections Filtered Data
  const activeBayJobs = openJobs.filter(j => ['repairing', 'diagnosing'].includes(j.status));
  const pendingEstimates = openJobs.filter(j => !j.authorized || j.status === 'estimate' || j.status === 'new');
  const lowStockParts = parts.filter(p => (p.qty_on_hand ?? p.qtyOnHand) != null && Number(p.qty_on_hand ?? 0) <= Number(p.min_stock ?? 0));
  const unbilledInvoices = invoices.filter(inv => inv.status !== 'paid');
  const readyToInvoiceJobs = openJobs.filter(j => j.status === 'ready_invoice' || j.status === 'ready_to_invoice');
  const waitingPartsJobs = openJobs.filter(j => j.status === 'waiting_parts');

  // Dynamic Live Activity derived from real data
  const liveActivities = openJobs.slice(0, 3).map((job, idx) => ({
    id: idx,
    title: job.authorized ? 'Customer Authorized' : `Status: ${(job.status || 'Active').replace('_', ' ').toUpperCase()}`,
    desc: `${job.customer || 'Fleet Customer'} · ${job.unit || 'Unit'} (${job.billedLabor || '$0.00 CAD'}).`,
    link: `/dashboard/jobs/${job.id}`
  }));

  // Stage ratios + invoice spark points for Corbel KPI micro-visuals
  const totalOpenForBars = Math.max(openJobs.length, 4);
  const stageRatios = [
    Math.max(0.25, Math.min(1, openJobs.filter(j => j.status === 'new').length / totalOpenForBars + 0.25)),
    Math.max(0.28, Math.min(1, activeBayJobs.length / totalOpenForBars + 0.3)),
    Math.max(0.25, Math.min(1, waitingPartsJobs.length / totalOpenForBars + 0.2)),
    Math.max(0.28, Math.min(1, readyToInvoiceJobs.length / totalOpenForBars + 0.3)),
    Math.max(0.32, Math.min(1, openJobs.filter(j => j.authorized).length / totalOpenForBars + 0.25)),
    Math.max(0.35, Math.min(1, openJobs.length / Math.max(totalOpenForBars, 8) + 0.35))
  ];
  const invoiceSparkPoints = invoices.length >= 2
    ? invoices.slice(0, 7).reverse().map((inv) => parseFloat(inv.total) || 100)
    : [18, 28, 24, 38, 34, 48, 56];

  const filterTabs = [
    { id: 'all', label: `All Jobs (${openJobs.length})` },
    { id: 'in_progress', label: `In Progress (${jobs.filter(j => j.status === 'repairing' || j.status === 'diagnosing').length})` },
    { id: 'waiting_parts', label: `Waiting Parts (${jobs.filter(j => j.status === 'waiting_parts').length})` },
    { id: 'ready_invoice', label: `Ready to Invoice (${jobs.filter(j => j.status === 'ready_invoice' || j.status === 'ready_to_invoice').length})` }
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className={styles.dashboardContainer}>
      {/* Minimal Page Header */}
      <motion.div
        className={styles.welcomeBanner}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: CORBEL_EXPO }}
      >
        <div>
          <h1 className={styles.pageTitle}>Overview</h1>
          <p className={styles.pageSubtitle}>
            Active repair orders, floor hours, and shop margin performance.
          </p>
        </div>
        <div className={styles.welcomeActions}>
          <div className={styles.syncStatus}>
            <span className={styles.liveDotPulse} aria-hidden="true" />
            <span>Synced</span>
          </div>
        </div>
      </motion.div>

      {isLoading ? (
        <div aria-busy="true" aria-label="Loading overview">
          <div className={styles.kpiGrid}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={styles.kpiCard}>
                <div className={styles.skeletonBox} style={{ width: '52%', height: '12px', marginBottom: '14px' }} />
                <div className={styles.skeletonBox} style={{ width: '64%', height: '28px', marginBottom: '10px' }} />
                <div className={styles.skeletonBox} style={{ width: '44%', height: '12px' }} />
              </div>
            ))}
          </div>

          <div className={styles.quickStrip}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={styles.quickLink}>
                <div className={styles.skeletonBox} style={{ width: '75%', height: '14px' }} />
              </div>
            ))}
          </div>

          <div className={styles.mainGrid}>
            <div className={styles.jobBoardContainer}>
              <div className={styles.skeletonBox} style={{ width: '180px', height: '20px', marginBottom: '18px' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className={styles.jobCard}>
                    <div className={styles.skeletonBox} style={{ width: '24%', height: '12px' }} />
                    <div className={styles.skeletonBox} style={{ width: '58%', height: '18px' }} />
                    <div className={styles.skeletonBox} style={{ width: '80%', height: '13px' }} />
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.rightFeedCol}>
              <div className={styles.feedCard}>
                <div className={styles.skeletonBox} style={{ width: '60%', height: '16px', marginBottom: '14px' }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className={styles.skeletonBox} style={{ width: '100%', height: '48px' }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* 1. Interactive KPI Metric Strip */}
          <motion.div
            className={styles.kpiGrid}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: CORBEL_EXPO }}
          >
            <Link href="/dashboard/jobs" className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Active Repair Jobs</span>
                <div className={styles.kpiIconWrapper}>
                  <Wrench size={16} />
                </div>
              </div>
              <div className={styles.kpiBodyRow}>
                <div className={styles.kpiValue}>
                  <CountUp value={activeJobsCount} /> <span className={styles.kpiUnit}>Jobs</span>
                </div>
                <div className={styles.kpiMicroViz}>
                  <KpiStageBars ratios={stageRatios} />
                </div>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.greenText}>{activeJobsCount > 0 ? 'Active' : 'Idle'}</span> in Bays &amp; Roadside ↗
              </div>
            </Link>

            <Link href="/dashboard/labour" className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Clocked Tech Hours</span>
                <div className={styles.kpiIconWrapper}>
                  <Clock size={16} />
                </div>
              </div>
              <div className={styles.kpiBodyRow}>
                <div className={styles.kpiValue}>
                  <CountUp value={totalClocked} format={(v) => v.toFixed(1)} /> <span className={styles.kpiUnit}>hrs today</span>
                </div>
                <div className={styles.kpiMicroViz}>
                  <KpiFloorEqualizer activeCount={activeTechsCount} />
                </div>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.greenText}>{activeTechsCount}</span> Techs Active on Floor ↗
              </div>
            </Link>

            <Link href="/dashboard/invoices" className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Invoiced Revenue</span>
                <div className={styles.kpiIconWrapper}>
                  <DollarSign size={16} />
                </div>
              </div>
              <div className={styles.kpiBodyRow}>
                <div className={styles.kpiValue}>
                  $<CountUp value={Math.floor(totalInvoiced)} /> <span className={styles.kpiUnit}>CAD</span>
                </div>
                <div className={styles.kpiMicroViz}>
                  <KpiRevenueSpark points={invoiceSparkPoints} />
                </div>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.greenText}>{invoices.length}</span> total invoices ↗
              </div>
            </Link>

            <Link href="/dashboard/reports" className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Avg Gross Margin</span>
                <div className={styles.kpiIconWrapper}>
                  <TrendingUp size={16} />
                </div>
              </div>
              <div className={styles.kpiBodyRow}>
                <div className={styles.kpiValue}>
                  {avgMargin != null ? <><CountUp value={Math.round(avgMargin)} />%</> : '--'}
                </div>
                <div className={styles.kpiMicroViz}>
                  <KpiMarginRing pct={avgMargin != null ? Math.round(avgMargin) : 0} />
                </div>
              </div>
              <div className={styles.kpiMeta}>
                <span className={styles.greenText}>{avgMargin != null ? 'Target: >60%' : 'No priced jobs yet'}</span> ↗
              </div>
            </Link>
          </motion.div>

          {/* 2. Compact Workspace Quick-Links Strip */}
          <motion.div
            className={styles.quickStrip}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: CORBEL_EXPO }}
          >
            <Link href="/dashboard/jobs" className={styles.quickLink}>
              <span>Work Orders</span>
              <strong>{activeJobsCount} active</strong>
            </Link>
            <Link href="/dashboard/jobs" className={styles.quickLink}>
              <span>Waiting on Parts</span>
              <strong>{waitingPartsJobs.length} blocked</strong>
            </Link>
            <Link href="/dashboard/jobs" className={styles.quickLink}>
              <span>Ready to Invoice</span>
              <strong>{readyToInvoiceJobs.length}</strong>
            </Link>
            <Link href="/dashboard/invoices" className={styles.quickLink}>
              <span>Unpaid Invoices</span>
              <strong>{unbilledInvoices.length}</strong>
            </Link>
            <Link href="/dashboard/parts" className={styles.quickLink}>
              <span>Parts Inventory</span>
              <strong>{lowStockParts.length > 0 ? `${lowStockParts.length} low` : `${parts.length} SKUs`}</strong>
            </Link>
          </motion.div>

          {/* 3. Main Command Center Grid: Repair Orders + Floor & Activity */}
          <motion.div
            className={styles.mainGrid}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.12, ease: CORBEL_EXPO }}
          >
            {/* Left / Center: Job Command Board */}
            <div className={styles.jobBoardContainer}>
              <div className={styles.boardHeader}>
                <h2 className={styles.sectionTitle}>Active Repair Orders</h2>

                <div className={styles.boardTools}>
                  <div className={styles.inlineSearchWrap}>
                    <Search size={14} className={styles.inlineSearchIcon} />
                    <input
                      type="text"
                      value={inlineQuery}
                      onChange={(e) => setInlineQuery(e.target.value)}
                      placeholder="Filter unit, RO #, customer..."
                      className={styles.inlineSearchInput}
                      aria-label="Filter active repair orders"
                    />
                    {inlineQuery && (
                      <button
                        type="button"
                        className={styles.inlineClearBtn}
                        onClick={() => setInlineQuery('')}
                        aria-label="Clear filter"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {/* Filter Tabs with Corbel sliding pill */}
                  <div className={styles.filterTabs} role="tablist" aria-label="Filter repair orders">
                    {filterTabs.map((tab) => {
                      const active = filter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setFilter(tab.id)}
                          className={`${styles.filterBtn} ${active ? styles.filterBtnActive : ''}`}
                        >
                          {active && (
                            <motion.span
                              layoutId="overview-ro-tab"
                              className={styles.filterBtnPill}
                              transition={{ type: 'spring', bounce: 0.16, duration: 0.36 }}
                            />
                          )}
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Job Cards List */}
              <div className={styles.jobCardsList}>
                {filteredJobs.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-secondary)', background: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }}
                  >
                    No work orders found in this category.
                  </motion.div>
                ) : (
                  <AnimatePresence initial={false}>
                  {filteredJobs.map((job, idx) => (
                    <motion.div
                      key={job.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.18), ease: CORBEL_EXPO }}
                      whileHover={{ y: -2 }}
                      className={styles.jobCard}
                    >
                      <div className={styles.jobTopRow}>
                        <div className={styles.unitBox}>
                          <span className={styles.jobId}>{job.id}</span>
                          <h3 className={styles.unitName}>{job.unit}</h3>
                        </div>

                        <div className={styles.statusPillGroup}>
                          {(job.status === 'repairing' || job.status === 'diagnosing') && (
                            <span className={styles.statusInProgress}>
                              <span className={styles.dotBlue} /> In Progress
                            </span>
                          )}
                          {job.status === 'waiting_parts' && (
                            <span className={styles.statusWaiting}>
                              <span className={styles.dotAmber} /> Waiting Parts
                            </span>
                          )}
                          {(job.status === 'ready_invoice' || job.status === 'ready_to_invoice') && (
                            <span className={styles.statusReady}>
                              <span className={styles.dotGreen} /> Ready to Invoice
                            </span>
                          )}
                          {job.status === 'new' && (
                            <span className={styles.statusNeutral}>
                              <span className={styles.dotGray} /> New
                            </span>
                          )}
                          <span className={styles.marginTag}>
                            Margin <strong>{job.margin}</strong>
                          </span>
                        </div>
                      </div>

                      <div className={styles.customerRow}>
                        <span className={styles.customerName}>{job.customer}</span>
                        <span className={styles.issueText}>{job.issue}</span>
                      </div>

                      <div className={styles.jobFooter}>
                        <div className={styles.techBadge}>
                          <User size={13} />
                          <span>{job.tech}</span>
                          <span className={styles.timerBadge}>
                            <Clock size={12} /> {job.timer}
                          </span>
                        </div>

                        <div className={styles.partsBadge}>
                          <Package size={13} />
                          <span>{job.partsStatus}</span>
                        </div>

                        <div className={styles.jobAction}>
                          <span className={styles.laborCost}>{job.billedLabor}</span>
                          <Link href={`/dashboard/jobs/${job.id}`} className={styles.cardActionBtn} style={{ textDecoration: 'none' }}>
                            Open <ChevronRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  </AnimatePresence>
                )}
              </div>
            </div>

            {/* Right Column: Corbel Shop Score Gauge, Technician Clocks & Live Activity */}
            <div className={styles.rightFeedCol}>
              <div className={styles.feedCard}>
                <div className={styles.feedHeader}>
                  <h3 className={styles.feedTitle}>Shop Performance Score</h3>
                  <Link href="/dashboard/reports" className={styles.feedSubtitle} style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
                    Reports ↗
                  </Link>
                </div>
                <CorbelGauge
                  score={avgMargin != null ? Math.min(100, Math.round(avgMargin * 0.8 + (openJobs.length > 0 ? Math.max(0, 20 - waitingPartsJobs.length * 4) : 15))) : 78}
                  subtitle="of 100 points"
                  verdict={
                    avgMargin != null
                      ? avgMargin >= 60
                        ? `Gross margin at ${Math.round(avgMargin)}% · ${waitingPartsJobs.length} waiting parts`
                        : `Margin at ${Math.round(avgMargin)}% · below 60% shop target`
                      : `${openJobs.length} open repair orders on floor`
                  }
                />
              </div>

              {/* Tech Time Clock Feed */}
              <div className={styles.feedCard}>
                <div className={styles.feedHeader}>
                  <h3 className={styles.feedTitle}>Technician Floor Clocks</h3>
                  <span className={styles.feedSubtitle}>{activeTechsCount} Clocked In</span>
                </div>

                <div className={styles.techList}>
                  {technicians.length === 0 ? (
                    <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>
                      No technicians registered
                    </div>
                  ) : (
                    technicians.map((t, idx) => (
                      <Link key={idx} href="/dashboard/labour" className={styles.techItem}>
                        <div className={styles.techAvatar}>{t.avatar}</div>
                        <div className={styles.techInfo}>
                          <div className={styles.techNameRow}>
                            <span className={styles.techName}>{t.name}</span>
                            <span className={`${styles.techStatus} ${(t.status || '').toLowerCase() === 'active' ? styles.statusActive : (t.status || '').toLowerCase() === 'paused' ? styles.statusPaused : styles.statusDone}`}>
                              {t.status}
                            </span>
                          </div>
                          <div className={styles.techJob}>{t.activeJob}</div>
                          <div className={styles.techTimer}>Clocked: <strong>{t.timer}</strong></div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Real-Time Live Shop Activity & Margin Guard */}
              <div className={styles.feedCard}>
                <div className={styles.feedHeader}>
                  <h3 className={styles.feedTitle}>Live Shop Activity</h3>
                  <Link href="/dashboard/reports" style={{ color: 'var(--color-primary)', display: 'flex', alignItems: 'center' }} title="View Detailed Reports">
                    <ArrowUpRight size={16} className={styles.feedIcon} />
                  </Link>
                </div>

                <div className={styles.alertList}>
                  {liveActivities.length === 0 ? (
                    <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                      No recent shop activity
                    </div>
                  ) : (
                    liveActivities.map((act) => (
                      <Link
                        key={act.id}
                        href={act.link}
                        className={styles.alertItem}
                        style={{ textDecoration: 'none', color: 'inherit', display: 'flex', cursor: 'pointer', transition: 'background 0.15s ease' }}
                      >
                        <CheckCircle2 size={16} className={styles.checkAlertIcon} />
                        <div>
                          <div className={styles.alertTitle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span>{act.title}</span>
                            <span style={{ fontSize: '0.65rem', color: 'var(--color-primary)', fontWeight: 600 }}>View ↗</span>
                          </div>
                          <div className={styles.alertDesc}>{act.desc}</div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
    </MotionConfig>
  );
}
