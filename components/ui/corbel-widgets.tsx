"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function CorbelCount({
  value,
  format = (n: number) => Math.round(n).toLocaleString("en-US"),
  duration = 0.9,
  delay = 0,
  className = "",
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const [text, setText] = useState(() => format(value));

  useMotionValueEvent(mv, "change", (latest) => {
    setText(format(latest));
  });

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      setText(format(value));
      return;
    }
    const ctrl = animate(mv, value, { duration, delay, ease: EXPO });
    return () => ctrl.stop();
  }, [value, duration, delay, reduce, mv]);

  return <span className={className}>{text}</span>;
}

const TICKS = 31;
const GAUGE_ARC = "M30 125 A90 90 0 0 1 210 125";
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 5 === 0 ? 113 : 109;
  return {
    x1: 120 + r1 * Math.cos(a),
    y1: 125 - r1 * Math.sin(a),
    x2: 120 + r2 * Math.cos(a),
    y2: 125 - r2 * Math.sin(a),
  };
});

export function CorbelGauge({
  score,
  subtitle = "of 100 points",
  verdict,
}: {
  score: number;
  subtitle?: string;
  verdict?: string;
}) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score || 0)));
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const v = useMotionValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (reduce) {
      v.set(safeScore);
      return;
    }
    const ctrl = animate(v, safeScore, {
      duration: 1.4,
      delay: first.current ? 0.25 : 0,
      ease: IN_OUT,
    });
    first.current = false;
    return () => ctrl.stop();
  }, [safeScore, reduce, v]);

  const len = useTransform(v, (x) => Math.max(0.01, x / 100));
  const kx = useTransform(v, (x) => 120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI));
  const ky = useTransform(v, (x) => 125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI));
  const [lit, setLit] = useState(-1);
  const [displayNum, setDisplayNum] = useState(safeScore);

  useMotionValueEvent(v, "change", (x) => {
    setDisplayNum(Math.round(x));
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
      <div style={{ position: "relative", width: "100%", maxWidth: "256px" }}>
        <svg
          viewBox="0 0 240 136"
          style={{ display: "block", width: "100%", height: "auto", overflow: "visible" }}
          role="img"
          aria-label={`Shop efficiency score ${safeScore} of 100`}
        >
          <defs>
            <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#60A5FA" />
              <stop offset=".55" stopColor="#1D4ED8" />
              <stop offset="1" stopColor="#16A34A" />
            </linearGradient>
          </defs>
          <g>
            {TICK_LINES.map((t, i) => (
              <line
                key={i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke="#1D4ED8"
                strokeWidth={2}
                strokeLinecap="round"
                style={{ opacity: i <= lit ? 0.85 : 0.14, transition: "opacity 0.25s" }}
              />
            ))}
          </g>
          <path d={GAUGE_ARC} fill="none" stroke="#E4E4E7" strokeWidth={14} strokeLinecap="round" />
          <motion.path
            d={GAUGE_ARC}
            fill="none"
            stroke={`url(#${id}g)`}
            strokeWidth={14}
            strokeLinecap="round"
            style={{ pathLength: len }}
          />
          <motion.circle r={9} cx={kx} cy={ky} fill="#FFFFFF" stroke="#1D4ED8" strokeWidth={3} />
          <motion.circle r={3.5} cx={kx} cy={ky} fill="#1D4ED8" />
        </svg>
        <div
          style={{
            position: "absolute",
            insetInline: 0,
            bottom: 0,
            display: "grid",
            justifyItems: "center",
            gap: "2px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "2rem",
              fontWeight: 800,
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              color: "var(--color-text)",
            }}
          >
            {displayNum}
          </span>
          <span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{subtitle}</span>
        </div>
      </div>
      {verdict && (
        <p
          style={{
            fontSize: "12.5px",
            color: "var(--color-text-secondary)",
            textAlign: "center",
            margin: 0,
          }}
        >
          {verdict}
        </p>
      )}
    </div>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYPARTS = ["12 AM – 8 AM", "8 AM – 12 PM", "12 PM – 4 PM", "4 PM – 12 AM"];
const HEAT_COLORS = ["#F4F5F7", "#DBEAFE", "#93C5FD", "#3B82F6", "#1D4ED8"];

export function CorbelHeatmap({
  matrix,
  unitLabel = "repair orders",
}: {
  matrix: number[][];
  unitLabel?: string;
}) {
  const flat = matrix.flat();
  const max = Math.max(...flat, 1);
  const level = (v: number) => (v <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((v / max) * 4))));
  const [hot, setHot] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const show = (r: number, c: number, el: HTMLElement) => {
    const wrap = wrapRef.current?.getBoundingClientRect();
    const rc = el.getBoundingClientRect();
    if (!wrap) return;
    setHot({ r, c, x: rc.left - wrap.left + rc.width / 2, y: rc.top - wrap.top });
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "4px",
          fontSize: "11px",
          color: "var(--color-text-muted)",
          marginBottom: "10px",
        }}
        aria-hidden="true"
      >
        <span>0</span>
        {HEAT_COLORS.map((c, idx) => (
          <span
            key={idx}
            style={{ width: "12px", height: "12px", borderRadius: "4px", backgroundColor: c }}
          />
        ))}
        <span>{Math.max(...flat, 0)}</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "92px repeat(7, minmax(0, 1fr))",
          alignItems: "center",
          gap: "6px",
        }}
        onPointerLeave={() => setHot(null)}
      >
        <span />
        {DAYS.map((d) => (
          <span
            key={d}
            style={{ fontSize: "11px", color: "var(--color-text-muted)", textAlign: "center" }}
          >
            {d}
          </span>
        ))}

        {matrix.map((row, r) => (
          <div key={r} style={{ display: "contents" }}>
            <span
              style={{
                fontSize: "11px",
                color: "var(--color-text-secondary)",
                whiteSpace: "nowrap",
              }}
            >
              {DAYPARTS[r]}
            </span>
            {row.map((v, c) => (
              <span
                key={c}
                style={{ height: "28px" }}
                onPointerEnter={(e) => show(r, c, e.currentTarget)}
              >
                <motion.span
                  style={{
                    display: "block",
                    height: "100%",
                    borderRadius: "7px",
                    backgroundColor: HEAT_COLORS[level(v)],
                    boxShadow:
                      hot && hot.r === r && hot.c === c
                        ? "0 0 0 2px #FFFFFF, 0 0 0 3.5px #1D4ED8"
                        : undefined,
                    transition: "background-color 0.25s ease",
                  }}
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.45,
                    ease: BACK,
                    delay: reduce ? 0 : (r * 7 + c) * 0.015,
                  }}
                />
              </span>
            ))}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {hot && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, x: hot.x, y: hot.y - 46 }}
            animate={{ opacity: 1, scale: 1, x: hot.x, y: hot.y - 46 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.16, ease: BACK }}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              translateX: "-50%",
              pointerEvents: "none",
              zIndex: 10,
              backgroundColor: "#0F172A",
              color: "#FFFFFF",
              padding: "6px 10px",
              borderRadius: "8px",
              fontSize: "11.5px",
              whiteSpace: "nowrap",
              boxShadow: "0 8px 20px rgba(9, 9, 11, 0.22)",
            }}
            aria-hidden="true"
          >
            <strong style={{ display: "block" }}>
              {matrix[hot.r]?.[hot.c] ?? 0} {unitLabel}
            </strong>
            <span style={{ opacity: 0.78 }}>
              {DAYS[hot.c]}, {DAYPARTS[hot.r]}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const DONUT_GAP = 1.6;

export function CorbelDonut({
  slices,
  formatValue = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`,
}: {
  slices: { label: string; value: number; color: string }[];
  formatValue?: (n: number) => string;
}) {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  const [focus, setFocus] = useState(-1);
  const reduce = useReducedMotion();

  let acc = 0;
  const segs = slices.map((p) => {
    const share = total > 0 ? (Math.max(0, p.value) / total) * 100 : 0;
    const s = { start: acc, len: share };
    acc += share;
    return s;
  });

  const largestIdx = slices.reduce(
    (best, cur, j) => (cur.value > (slices[best]?.value ?? 0) ? j : best),
    0
  );
  const activeIdx = focus < 0 ? largestIdx : focus;
  const activeSlice = slices[activeIdx];
  const activePct = total > 0 && activeSlice ? Math.round((activeSlice.value / total) * 100) : 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) 156px",
        gap: "18px",
        alignItems: "center",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "1.5rem",
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            color: "var(--color-text)",
            marginBottom: "12px",
          }}
        >
          <CorbelCount value={total} format={formatValue} />
        </div>
        <ul style={{ display: "grid", gap: "4px", margin: 0, padding: 0, listStyle: "none" }}>
          {slices.map((part, i) => (
            <li key={part.label}>
              <button
                type="button"
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus(-1)}
                onClick={() => setFocus((f) => (f === i ? -1 : i))}
                style={{
                  display: "flex",
                  width: "100%",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 8px",
                  borderRadius: "8px",
                  backgroundColor: focus === i ? "var(--color-surface)" : "transparent",
                  opacity: focus >= 0 && focus !== i ? 0.45 : 1,
                  transition: "background-color 0.16s, opacity 0.16s",
                  textAlign: "left",
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "3px",
                    backgroundColor: part.color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ flex: 1, fontSize: "12.5px", color: "var(--color-text-secondary)" }}>
                  {part.label}
                </span>
                <strong
                  style={{
                    fontSize: "12.5px",
                    fontVariantNumeric: "tabular-nums",
                    color: "var(--color-text)",
                  }}
                >
                  {formatValue(part.value)}
                </strong>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div style={{ position: "relative", width: "156px", height: "156px" }}>
        <svg viewBox="0 0 160 160" style={{ width: "100%", height: "100%", overflow: "visible" }}>
          <circle cx="80" cy="80" r="62" fill="none" stroke="#F4F5F7" strokeWidth={18} />
          {total > 0 &&
            segs.map((s, i) => (
              <motion.circle
                key={slices[i].label}
                cx="80"
                cy="80"
                r="62"
                fill="none"
                strokeWidth={18}
                stroke={slices[i].color}
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                initial={reduce ? false : { pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: Math.max(0, s.len - DONUT_GAP) / 100,
                  rotate: -90 + (s.start + DONUT_GAP / 2) * 3.6,
                  opacity: focus < 0 || focus === i ? 1 : 0.32,
                  scale: focus === i ? 1.05 : 1,
                }}
                transition={{ duration: 0.75, ease: IN_OUT, delay: reduce ? 0 : i * 0.08 }}
                style={{ originX: "50%", originY: "50%" }}
              />
            ))}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeContent: "center",
            textAlign: "center",
            pointerEvents: "none",
          }}
        >
          <strong
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "1.375rem",
              lineHeight: 1.1,
              color: "var(--color-text)",
            }}
          >
            {activePct}%
          </strong>
          <span style={{ fontSize: "11px", color: "var(--color-text-muted)" }}>
            {activeSlice?.label || "—"}
          </span>
        </div>
      </div>
    </div>
  );
}
