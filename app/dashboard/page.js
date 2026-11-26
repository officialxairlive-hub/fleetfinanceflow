'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';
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

  return (
    <div className={styles.dashboardContainer}>
      {/* Minimal Page Header */}
      <div className={styles.welcomeBanner}>
        <div>
          <h1 className={styles.pageTitle}>Overview</h1>
          <p className={styles.pageSubtitle}>
            Active repair orders, floor hours, and shop margin performance.
          </p>
        </div>
        <div className={styles.syncStatus}>
          <span className={styles.liveDot} />
          <span>Synced</span>
        </div>
      </div>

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
          <div className={styles.kpiGrid}>
            <Link href="/dashboard/jobs" className={styles.kpiCard}>
              <div className={styles.kpiHeader}>
                <span className={styles.kpiLabel}>Active Repair Jobs</span>
                <div className={styles.kpiIconWrapper}>
                  <Wrench size={16} />
                </div>
              </div>
              <div className={styles.kpiValue}>{activeJobsCount} <span className={styles.kpiUnit}>Jobs</span></div>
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
              <div className={styles.kpiValue}>{totalClocked.toFixed(1)} <span className={styles.kpiUnit}>hrs today</span></div>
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
              <div className={styles.kpiValue}>${Math.floor(totalInvoiced).toLocaleString()} <span className={styles.kpiUnit}>CAD</span></div>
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
              <div className={styles.kpiValue}>{avgMargin != null ? `${Math.round(avgMargin)}%` : '--'}</div>
              <div className={styles.kpiMeta}>
                <span className={styles.greenText}>{avgMargin != null ? 'Target: >60%' : 'No priced jobs yet'}</span> ↗
              </div>
            </Link>
          </div>

          {/* 2. Compact Workspace Quick-Links Strip */}
          <div className={styles.quickStrip}>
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
          </div>

          {/* 3. Main Command Center Grid: Repair Orders + Floor & Activity */}
          <div className={styles.mainGrid}>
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

                  {/* Filter Tabs */}
                  <div className={styles.filterTabs}>
                  <button
                    onClick={() => setFilter('all')}
                    className={`${styles.filterBtn} ${filter === 'all' ? styles.filterBtnActive : ''}`}
                  >
                    All Jobs ({openJobs.length})
                  </button>
                  <button
                    onClick={() => setFilter('in_progress')}
                    className={`${styles.filterBtn} ${filter === 'in_progress' ? styles.filterBtnActive : ''}`}
                  >
                    In Progress ({jobs.filter(j => j.status === 'repairing' || j.status === 'diagnosing').length})
                  </button>
                  <button
                    onClick={() => setFilter('waiting_parts')}
                    className={`${styles.filterBtn} ${filter === 'waiting_parts' ? styles.filterBtnActive : ''}`}
                  >
                    Waiting Parts ({jobs.filter(j => j.status === 'waiting_parts').length})
                  </button>
                  <button
                    onClick={() => setFilter('ready_invoice')}
                    className={`${styles.filterBtn} ${filter === 'ready_invoice' ? styles.filterBtnActive : ''}`}
                  >
                    Ready to Invoice ({jobs.filter(j => j.status === 'ready_invoice' || j.status === 'ready_to_invoice').length})
                  </button>
                  </div>
                </div>
              </div>

              {/* Job Cards List */}
              <div className={styles.jobCardsList}>
                {filteredJobs.length === 0 ? (
                  <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-secondary)', background: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
                    No work orders found in this category.
                  </div>
                ) : (
                  filteredJobs.map((job) => (
                    <div key={job.id} className={styles.jobCard}>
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
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Column: Technician Floor Feed & Real-Time Profit Stream */}
            <div className={styles.rightFeedCol}>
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
          </div>
        </>
      )}
    </div>
  );
}
