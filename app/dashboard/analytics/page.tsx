'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CorbelDashboard from '@/components/ui/corbel-sales-dashboard';

export default function AnalyticsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.375rem',
              fontWeight: 700,
              color: 'var(--color-text)',
              marginBottom: '2px',
            }}
          >
            Sales &amp; Executive Analytics Studio
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
            Interactive revenue forecasting, fulfilment telemetry, heatmaps, and palette controls powered by Corbel.
          </p>
        </div>

        <Link
          href="/dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '8px',
            border: '1px solid var(--color-border)',
            background: '#FFFFFF',
            fontSize: '12.5px',
            fontWeight: 600,
            color: 'var(--color-text)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={14} />
          Back to Shop Overview
        </Link>
      </div>

      <div
        style={{
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
          boxShadow: '0 8px 30px rgba(9, 9, 11, 0.06)',
        }}
      >
        <CorbelDashboard
          storeName="Fleet Finance Flow"
          ownerName="Shop Manager"
          palette="ocean"
          theme="light"
          className="lg:!h-[calc(100dvh-190px)]"
        />
      </div>
    </div>
  );
}
