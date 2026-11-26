'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';
import { statusLabels } from '../lib/demoData';
import { Wrench, Receipt, Truck, CreditCard, ExternalLink, Download } from 'lucide-react';
import styles from './portal.module.css';

function PortalContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  
  // Hardcoded to demo customer CUST-001
  const customerId = 'CUST-001';

  const [activeOrders, setActiveOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [unpaidInvoices, setUnpaidInvoices] = useState([]);
  const [fleetUnits, setFleetUnits] = useState([]);
  const [historyUnit, setHistoryUnit] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPortalData() {
      setIsLoading(true);
      try {
        const [woRes, invRes, unitRes] = await Promise.all([
          supabase.from('work_orders').select('*').eq('customer_id', customerId),
          supabase.from('invoices').select('*').eq('customer_id', customerId),
          supabase.from('units').select('*').eq('customer_id', customerId)
        ]);

        if (woRes.error) throw woRes.error;
        if (invRes.error) throw invRes.error;
        if (unitRes.error) throw unitRes.error;

        // Map Work Orders
        const mappedWos = (woRes.data || []).map(wo => ({
          ...wo,
          unitDisplay: wo.unit_display,
          estimatedCost: wo.estimated_cost
        }));
        setAllOrders(mappedWos);
        setActiveOrders(mappedWos.filter(wo => !['completed', 'invoiced', 'paid'].includes(wo.status)));

        // Map Invoices
        const unpaidInv = (invRes.data || []).filter(inv => inv.status !== 'paid');
        setUnpaidInvoices(unpaidInv.map(inv => ({
          ...inv,
          issueDate: inv.issue_date,
          dueDate: inv.due_date
        })));

        // Map Units
        setFleetUnits((unitRes.data || []).map(u => ({
          ...u,
          unitDisplay: `#${u.unit_number} - ${u.make} ${u.model}`,
          nextPM: u.next_pm ? JSON.stringify(u.next_pm) : 'N/A'
        })));

      } catch (err) {
        console.error("Error fetching portal data:", err);
        setError(err.message || 'Failed to fetch data from Supabase');
      } finally {
        setIsLoading(false);
      }
    }
    fetchPortalData();
  }, [customerId]);

  const unpaidTotal = unpaidInvoices.reduce((sum, inv) => sum + Number(inv.total || 0), 0);

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Welcome back, Interstate Haulers</h1>
        <p className={styles.pageSubtitle}>View your fleet's repair status, approve estimates, and pay invoices.</p>
        <span style={{display: 'inline-block', marginTop:'12px', fontSize:'12px', background:'var(--color-primary)', color:'white', padding:'4px 8px', borderRadius:'12px'}}>
          SUPABASE LIVE SYNC
        </span>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)' }}>Loading customer portal data...</div>
      ) : error ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'red' }}><strong>Error:</strong> {error}</div>
      ) : (
        <>
          {(activeTab === 'overview' || activeTab === 'jobs') && (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>Active Repair Orders</h3>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>
                  {activeOrders.length} Open Jobs
                </span>
              </div>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>WO #</th>
                    <th>Unit</th>
                    <th>Status</th>
                    <th>Opened Date</th>
                    <th>Est. Total</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {activeOrders.map(wo => (
                    <tr key={wo.id}>
                      <td><strong>{wo.id}</strong></td>
                      <td>{wo.unitDisplay}</td>
                      <td>
                        <span className={`${styles.pill} ${styles[wo.status?.replace('_', '')] || ''}`}>
                          {(statusLabels[wo.status] || {}).label || wo.status}
                        </span>
                      </td>
                      <td>{new Date(wo.created_at || Date.now()).toLocaleDateString()}</td>
                      <td>${Number(wo.estimatedCost || 0).toFixed(2)}</td>
                      <td>
                        <Link href={`/approve/${wo.id}`} className={styles.actionBtn}>
                          View & Approve <ExternalLink size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {activeOrders.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '24px' }}>No active repairs.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
          )}

          {(activeTab === 'overview' || activeTab === 'invoices') && (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>Outstanding Invoices</h3>
                <span style={{ color: '#ef4444', fontWeight: '600' }}>
                  ${unpaidTotal.toFixed(2)} Due
                </span>
              </div>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Issue Date</th>
                    <th>Due Date</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaidInvoices.map(inv => (
                    <tr key={inv.id}>
                      <td><strong>{inv.id}</strong></td>
                      <td>{new Date(inv.issueDate).toLocaleDateString()}</td>
                      <td>
                        <span style={{ color: new Date(inv.dueDate) < new Date() ? '#ef4444' : 'inherit' }}>
                          {new Date(inv.dueDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td><strong>${Number(inv.total || 0).toFixed(2)}</strong></td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <Link href={`/portal/${inv.id}`} className={`${styles.actionBtn} ${styles.payBtn}`} style={{ textDecoration: 'none' }}>
                            <CreditCard size={14} /> Pay Now
                          </Link>
                          <Link href={`/portal/${inv.id}`} className={styles.actionBtn} title="View / Print Invoice" style={{ textDecoration: 'none' }}>
                            <Download size={14} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {unpaidInvoices.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '24px' }}>All caught up! No unpaid invoices.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
          )}

          {(activeTab === 'overview' || activeTab === 'fleet') && (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3>My Fleet</h3>
              </div>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Unit ID</th>
                    <th>Description</th>
                    <th>VIN</th>
                    <th>Next Maintenance</th>
                    <th>History</th>
                  </tr>
                </thead>
                <tbody>
                  {fleetUnits.map(unit => (
                    <tr key={unit.id}>
                      <td><strong>{unit.unit_number}</strong></td>
                      <td>{unit.unitDisplay}</td>
                      <td><span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{unit.vin || '-'}</span></td>
                      <td>{unit.nextPM}</td>
                      <td>
                        <button type="button" className={styles.actionBtn} onClick={() => setHistoryUnit(unit)}>
                          View History
                        </button>
                      </td>
                    </tr>
                  ))}
                  {fleetUnits.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '24px' }}>No units found for your fleet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}

      {historyUnit && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px'
        }}>
          <div style={{
            backgroundColor: 'var(--color-surface)', borderRadius: '12px', border: '1px solid var(--color-border)',
            maxWidth: '520px', width: '100%', maxHeight: '80vh', overflowY: 'auto', padding: '24px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '17px' }}>Service History — Unit #{historyUnit.unit_number}</h3>
              <button type="button" onClick={() => setHistoryUnit(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--color-text-secondary)' }}>✕</button>
            </div>
            {(() => {
              const unitJobs = allOrders.filter(wo => wo.unit_id === historyUnit.id);
              if (unitJobs.length === 0) {
                return <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>No service history recorded for this unit.</p>;
              }
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {unitJobs.map(wo => (
                    <Link
                      key={wo.id}
                      href={`/portal/${wo.id}`}
                      style={{
                        display: 'block', padding: '10px 12px', borderRadius: '8px',
                        border: '1px solid var(--color-border)', textDecoration: 'none', color: 'var(--color-text)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, fontSize: '13px' }}>
                        <span>{wo.id}</span>
                        <span style={{ textTransform: 'capitalize' }}>{(wo.status || 'new').replace(/_/g, ' ')}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                        {wo.complaint || 'Scheduled service / maintenance'}
                      </div>
                    </Link>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </main>
  );
}

export default function PortalPage() {
  return (
    <Suspense fallback={<div style={{ padding: '24px' }}>Loading portal...</div>}>
      <PortalContent />
    </Suspense>
  );
}
