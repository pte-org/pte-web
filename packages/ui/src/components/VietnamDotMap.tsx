"use client";

import { useState, type KeyboardEvent, type ReactElement } from "react";
import { cn } from "../utils/cn";
import {
  HOANG_SA,
  MAINLAND,
  MAP_HEIGHT,
  MAP_WIDTH,
  PHU_QUOC,
  project,
  toPath,
  TRUONG_SA,
  type LonLat,
} from "./vietnamMapGeometry";

/** One place on the map; `value` sizes its dot and `title` is the hover text. */
export interface VietnamDotMapPoint {
  key: string;
  lonLat: LonLat;
  value: number;
  label: string;
  title: string;
}

export interface VietnamDotMapProps {
  points: readonly VietnamDotMapPoint[];
  ariaLabel: string;
  labels: { sea: string; hoangSa: string; truongSa: string };
  /** Only the largest dots are labelled, so nearby provinces never pile their names on each other. */
  labelLimit?: number;
  className?: string;
}

/** The smallest dot stays big enough to see and to hover; the largest stays clear of its neighbours. */
const MIN_RADIUS = 3.5;
const MAX_RADIUS = 15;
const HALO_RATIO = 1.4;
/** Points east of this longitude (the central coast) label to their left, away from the Hoang Sa label. */
const LABEL_LEFT_EAST_OF = 107.8;
const LABEL_GAP = 6;
const LABEL_MARGIN = 48;
const ARCHIPELAGO_LABEL_DROP = 22;
const DEFAULT_LABEL_LIMIT = 3;
/** Small dots still get a finger-sized target. */
const MIN_HIT_RADIUS = 10;
const HALO_TEXT =
  "fill-[var(--ink-primary)] [paint-order:stroke] stroke-[var(--surface-subtle)] stroke-[5px]";

/**
 * Dot area is proportional to the value (square-root radius), so a province with 4x the tenants looks 4x,
 * not 16x; only the smallest dots are raised to the visible minimum.
 */
const radiusFor = (value: number, max: number): number =>
  max <= 0 ? MIN_RADIUS : Math.max(MIN_RADIUS, MAX_RADIUS * Math.sqrt(value / max));

const Archipelago = ({
  points,
  label,
}: {
  points: readonly LonLat[];
  label: string;
}): ReactElement => {
  const projected = points.map(project);
  const cx = projected.reduce((sum, [x]) => sum + x, 0) / projected.length;
  const cy = projected.reduce((sum, [, y]) => sum + y, 0) / projected.length;
  return (
    <g>
      {projected.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} className="fill-[var(--ink-muted)]" />
      ))}
      <text
        x={Math.min(cx, MAP_WIDTH - LABEL_MARGIN)}
        y={cy + ARCHIPELAGO_LABEL_DROP}
        textAnchor="middle"
        className={cn("text-[11px] font-semibold", HALO_TEXT)}
      >
        {label}
      </text>
    </g>
  );
};

/**
 * What the map draws, in order. Dots go smallest first so big halos never hide small dots, with the chosen dot
 * last so its outline is never under a neighbour; names are the largest `labelLimit` plus the chosen one. A
 * chosen key that is no longer among the points (another period) is ignored rather than kept stale.
 */
export function dotMapLayers(
  points: readonly VietnamDotMapPoint[],
  labelLimit: number,
  selectedKey: string | null,
): {
  max: number;
  drawn: VietnamDotMapPoint[];
  named: VietnamDotMapPoint[];
  selected: VietnamDotMapPoint | null;
} {
  const max = points.reduce((highest, point) => Math.max(highest, point.value), 0);
  const ordered = [...points].sort((a, b) => a.value - b.value);
  const labelled = new Set(
    [...points]
      .sort((a, b) => b.value - a.value)
      .slice(0, labelLimit)
      .map((point) => point.key),
  );
  const selected = points.find((point) => point.key === selectedKey) ?? null;
  const drawn = selected
    ? [...ordered.filter((point) => point.key !== selected.key), selected]
    : ordered;
  const named = drawn.filter((point) => labelled.has(point.key) || point.key === selected?.key);
  return { max, drawn, named, selected };
}

/**
 * Illustrative (not survey-accurate) map of Vietnam, Hoang Sa and Truong Sa included, with one dot per point
 * sized by its value. Theme tokens only, so it reads in both light and dark themes. Clicking (or Enter/Space on)
 * a dot names it on the map; clicking it again or the empty map clears the choice. Hover keeps the native tooltip.
 */
export const VietnamDotMap = ({
  points,
  ariaLabel,
  labels,
  labelLimit = DEFAULT_LABEL_LIMIT,
  className,
}: VietnamDotMapProps): ReactElement => {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const { max, drawn, named, selected } = dotMapLayers(points, labelLimit, selectedKey);
  const [phuQuocX, phuQuocY] = project(PHU_QUOC);
  const toggle = (key: string): void => setSelectedKey((current) => (current === key ? null : key));
  const onDotKey = (event: KeyboardEvent<SVGGElement>, key: string): void => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggle(key);
  };

  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      role="group"
      aria-label={ariaLabel}
      className={cn("h-auto w-full", className)}
    >
      <rect
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        rx={16}
        className="fill-[var(--surface-subtle)]"
        onClick={() => setSelectedKey(null)}
      />
      <text
        x={MAP_WIDTH * 0.78}
        y={MAP_HEIGHT * 0.6}
        textAnchor="middle"
        className="fill-[var(--ink-muted)] text-sm font-semibold italic"
      >
        {labels.sea}
      </text>
      <path
        d={toPath(MAINLAND)}
        className="fill-[var(--surface-muted)] stroke-[var(--shell-border)]"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle
        cx={phuQuocX}
        cy={phuQuocY}
        r={4}
        className="fill-[var(--surface-muted)] stroke-[var(--shell-border)]"
        strokeWidth={1.5}
      />
      <Archipelago points={HOANG_SA} label={labels.hoangSa} />
      <Archipelago points={TRUONG_SA} label={labels.truongSa} />
      {drawn.map((point) => {
        const [x, y] = project(point.lonLat);
        const radius = radiusFor(point.value, max);
        const isSelected = point.key === selected?.key;
        return (
          <g
            key={point.key}
            role="button"
            tabIndex={0}
            aria-label={point.title}
            aria-pressed={isSelected}
            className="group cursor-pointer outline-none"
            onClick={() => toggle(point.key)}
            onKeyDown={(event) => onDotKey(event, point.key)}
          >
            <title>{point.title}</title>
            <circle
              cx={x}
              cy={y}
              r={Math.max(radius, MIN_HIT_RADIUS)}
              className="fill-transparent"
            />
            <circle
              cx={x}
              cy={y}
              r={radius * HALO_RATIO}
              className="fill-[var(--action)] opacity-15"
            />
            <circle
              cx={x}
              cy={y}
              r={radius}
              className={cn(
                "fill-[var(--action)] transition-opacity group-hover:opacity-75 group-focus-visible:stroke-[var(--ink-primary)]",
                isSelected ? "stroke-[var(--ink-primary)]" : "stroke-[var(--surface-subtle)]",
              )}
              strokeWidth={isSelected ? 2.5 : 1.5}
            />
          </g>
        );
      })}
      {/* Names sit in their own layer above every dot, so no later dot can cover one. */}
      {named.map((point) => {
        const [x, y] = project(point.lonLat);
        const radius = radiusFor(point.value, max);
        const toLeft = point.lonLat[0] > LABEL_LEFT_EAST_OF;
        return (
          <text
            key={`${point.key}-label`}
            x={toLeft ? x - radius - LABEL_GAP : x + radius + LABEL_GAP}
            y={y + 4}
            textAnchor={toLeft ? "end" : "start"}
            className={cn(
              "pointer-events-none font-bold",
              point.key === selected?.key ? "text-sm" : "text-xs",
              HALO_TEXT,
            )}
          >
            {point.label}
          </text>
        );
      })}
    </svg>
  );
};
