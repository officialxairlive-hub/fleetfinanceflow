'use client';

import { motion, useReducedMotion } from 'motion/react';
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

const EXPO = [0.16, 1, 0.3, 1];

const PILLARS = [
  {
    index: '01',
    title: 'Run every job',
    subtitle: 'Floor-to-office execution without paper clipboards',
    accent: '#2563EB',
    badge: 'Live Floor Control',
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
    accent: '#16A34A',
    badge: 'Automated Billing',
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
    accent: '#0284C7',
    badge: 'Dispatch & VINs',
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
    accent: '#D97706',
    badge: 'Margin Guard',
    items: [
      { icon: BarChart3, name: 'Reports', desc: 'Revenue, profit, labor efficiency, AR, and tech productivity.' },
      { icon: Sparkles, name: 'AI assistant', desc: 'Draft estimates, summarize notes, and speed up admin tasks.' },
      { icon: BellRing, name: 'Profit alerts', desc: "Get notified when a job's margin drops below threshold." },
      { icon: LayoutDashboard, name: 'Dashboard', desc: 'Live overview of every active job, tech, and bottleneck.' },
    ],
  },
];

export default function Features() {
  const reduced = useReducedMotion();

  return (
    <section className={styles.section} id="capabilities">
      <div className={styles.container}>
        <motion.div
          className={styles.header}
          initial={reduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: EXPO }}
        >
          <p className={styles.sectionTag}>Platform capabilities</p>
          <h2 className={styles.title}>Everything your shop needs. One platform.</h2>
          <p className={styles.subtitle}>
            Four deeply integrated operational systems designed to eliminate double entry and protect bay profit.
          </p>
        </motion.div>

        <div className={styles.bentoGrid}>
          {PILLARS.map((pillar, pIdx) => (
            <motion.div
              key={pillar.index}
              className={styles.bentoCard}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: pIdx * 0.07, ease: EXPO }}
              whileHover={reduced ? undefined : { y: -3 }}
            >
              <div className={styles.cardTop}>
                <div className={styles.indexPill}>
                  <span>{pillar.index}</span>
                </div>
                <span className={styles.badgePill}>{pillar.badge}</span>
              </div>

              <h3 className={styles.pillarTitle}>{pillar.title}</h3>
              <p className={styles.pillarSub}>{pillar.subtitle}</p>

              <div className={styles.itemsList}>
                {pillar.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.name} className={styles.featureItem}>
                      <div className={styles.featureIconWrap}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <strong className={styles.featureName}>{item.name}</strong>
                        <p className={styles.featureDesc}>{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
