'use client';

import {
  Wrench,
  Clock,
  Package,
  Camera,
  FileText,
  Receipt,
  CreditCard,
  RefreshCw,
  Truck,
  MessageSquare,
  History,
  Building2,
  BarChart3,
  Sparkles,
  BellRing,
  LayoutDashboard,
} from 'lucide-react';
import styles from './Features.module.css';

const PILLARS = [
  {
    index: '01',
    title: 'Run every job',
    subtitle: 'Floor-to-office execution without paper clipboards',
    items: [
      { icon: Wrench, name: 'Workflow management', desc: 'Organize repair orders by status, priority, tech, and due date.' },
      { icon: Clock, name: 'Time tracking', desc: 'Track technician hours per job to keep labor costs accurate.' },
      { icon: Package, name: 'Parts tracking', desc: 'Monitor parts costs, markup, suppliers, and per-job usage.' },
      { icon: Camera, name: 'Photo documentation', desc: 'Attach inspection shots and proof of work to every order.' },
    ],
  },
  {
    index: '02',
    title: 'Get paid faster',
    subtitle: 'Zero double entry from approval to bank deposit',
    items: [
      { icon: FileText, name: 'Estimates', desc: 'Create professional estimates with labor, parts, notes, and digital approvals.' },
      { icon: Receipt, name: 'Invoicing', desc: 'Convert completed jobs into clear invoices without duplicate entry.' },
      { icon: CreditCard, name: 'Payments', desc: 'Accept online and in-person card payments with payment links.' },
      { icon: RefreshCw, name: 'QuickBooks sync', desc: 'Sync invoices, customers, and payments to reduce manual work.' },
    ],
  },
  {
    index: '03',
    title: 'Fleet and customers',
    subtitle: 'Every unit, VIN, and fleet account in one record',
    items: [
      { icon: Truck, name: 'Fleet management', desc: 'Manage units, VINs, PM schedules, DOT inspections, and history.' },
      { icon: MessageSquare, name: 'Customer messaging', desc: 'Send updates, approvals, and repair info through simple workflows.' },
      { icon: History, name: 'Service history', desc: 'Complete repair records tied to every unit and customer.' },
      { icon: Building2, name: 'Multi-location', desc: 'Support for shops running multiple bays or locations.' },
    ],
  },
  {
    index: '04',
    title: 'Shop intelligence',
    subtitle: 'Protect gross margin before the truck leaves the bay',
    items: [
      { icon: BarChart3, name: 'Reports', desc: 'Revenue, profit, labor efficiency, AR, and tech productivity.' },
      { icon: Sparkles, name: 'AI assistant', desc: 'Draft estimates, summarize notes, and speed up admin tasks.' },
      { icon: BellRing, name: 'Profit alerts', desc: "Get notified when a job's margin drops below threshold." },
      { icon: LayoutDashboard, name: 'Dashboard', desc: 'Live overview of every active job, tech, and bottleneck.' },
    ],
  },
];

export default function Features() {
  return (
    <section className={styles.section} id="capabilities">
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.sectionTag}>Platform capabilities</p>
          <h2 className={styles.title}>Everything your shop needs. One platform.</h2>
          <p className={styles.subtitle}>Four operational areas in one system, with no jumping between tools.</p>
        </div>

        <div className={styles.ruledGrid}>
          {PILLARS.map((pillar) => (
            <div key={pillar.index} className={styles.pillar}>
              <div className={styles.pillarHeader}>
                <span className={styles.pillarIndex}>{pillar.index}</span>
                <div>
                  <h3 className={styles.pillarTitle}>{pillar.title}</h3>
                  <p className={styles.pillarSub}>{pillar.subtitle}</p>
                </div>
              </div>

              <ul className={styles.featureList}>
                {pillar.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.name} className={styles.featureRow}>
                      <span className={styles.iconCol} aria-hidden="true">
                        <Icon size={16} strokeWidth={1.5} />
                      </span>
                      <div>
                        <h4>{item.name}</h4>
                        <p>{item.desc}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
