import { useState } from 'react';

const COMPACT = [
  [1e9, 'tỷ'],
  [1e6, 'tr'],
  [1e3, 'k'],
];

export function formatCompact(value) {
  for (const [limit, suffix] of COMPACT) {
    if (Math.abs(value) >= limit) {
      return `${(value / limit).toFixed(1).replace(/\.0$/, '')} ${suffix}`;
    }
  }
  return String(Math.round(value));
}

// Catmull-Rom spline converted to cubic Béziers for a smooth line
function smoothPath(points) {
  if (points.length < 2) return '';
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

const W = 640;
const H = 240;
const PAD = { top: 16, right: 12, bottom: 28, left: 12 };

export function AreaChart({ labels, series, formatValue = formatCompact }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...series.flatMap((item) => item.data));
  const stepX = (W - PAD.left - PAD.right) / Math.max(1, labels.length - 1);
  const baseline = H - PAD.bottom;

  const pointsOf = (data) =>
    data.map((value, index) => ({
      x: PAD.left + index * stepX,
      y: PAD.top + (1 - value / max) * (baseline - PAD.top),
    }));

  const hoverX = hover === null ? 0 : PAD.left + hover * stepX;

  return (
    <div className='relative'>
      <svg viewBox={`0 0 ${W} ${H}`} className='w-full' role='img' aria-label='Biểu đồ khu vực'>
        {labels.map((label, index) => (
          <g key={label + index}>
            <line
              x1={PAD.left + index * stepX}
              x2={PAD.left + index * stepX}
              y1={PAD.top}
              y2={baseline}
              stroke='#e5e7eb'
              strokeWidth='1'
            />
            <text
              x={PAD.left + index * stepX}
              y={H - 8}
              textAnchor='middle'
              fontSize='11'
              fill='#9ca3af'
            >
              {label}
            </text>
          </g>
        ))}

        {hover !== null && (
          <rect
            x={hoverX - stepX / 2}
            y={PAD.top}
            width={stepX}
            height={baseline - PAD.top}
            fill='#e5e7eb'
            opacity='0.6'
          />
        )}

        {series.map((item) => {
          const points = pointsOf(item.data);
          const line = smoothPath(points);
          return (
            <g key={item.name}>
              <path
                d={`${line} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`}
                fill={item.color}
                opacity='0.12'
              />
              <path d={line} fill='none' stroke={item.color} strokeWidth='1.5' />
              {hover !== null && (
                <circle
                  cx={points[hover].x}
                  cy={points[hover].y}
                  r='4'
                  fill='#fff'
                  stroke={item.color}
                  strokeWidth='2'
                />
              )}
            </g>
          );
        })}

        {labels.map((label, index) => (
          <rect
            key={`hit-${label}-${index}`}
            x={PAD.left + index * stepX - stepX / 2}
            y={0}
            width={stepX}
            height={H}
            fill='transparent'
            onMouseEnter={() => setHover(index)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>

      {hover !== null && (
        <div
          className='pointer-events-none absolute top-2 rounded-lg bg-white px-3 py-2 text-xs shadow-lg'
          style={{ left: `${Math.min(75, Math.max(0, (hoverX / W) * 100 - 8))}%` }}
        >
          <p className='mb-1 font-semibold text-gray-700'>{labels[hover]}</p>
          {series.map((item) => (
            <p key={item.name} className='flex items-center gap-2 text-gray-600'>
              <span className='h-2 w-2 rounded-full' style={{ background: item.color }} />
              {item.name}: <b style={{ color: item.color }}>{formatValue(item.data[hover])}</b>
            </p>
          ))}
        </div>
      )}

      <div className='mt-2 flex gap-4 text-xs text-gray-500'>
        {series.map((item) => (
          <span key={item.name} className='flex items-center gap-1'>
            <span className='h-2 w-2 rounded-full' style={{ background: item.color }} />
            {item.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function MiniBars({ data, labels = [], color = '#4f46e5' }) {
  const max = Math.max(1, ...data);
  return (
    <div className='flex h-20 items-end justify-between gap-2'>
      {data.map((value, index) => (
        <div
          key={index}
          className='flex h-full flex-1 flex-col justify-end'
          title={`${labels[index] || ''}: ${value}`}
        >
          <div className='relative h-full w-full overflow-hidden rounded-full bg-gray-100'>
            <div
              className='absolute bottom-0 w-full rounded-full'
              style={{
                height: `${Math.max(value > 0 ? 8 : 0, (value / max) * 100)}%`,
                background: color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MiniLine({ data, labels = [], color = '#4f46e5' }) {
  const width = 200;
  const height = 70;
  const max = Math.max(1, ...data);
  const points = data.map((value, index) => ({
    x: 6 + index * ((width - 12) / Math.max(1, data.length - 1)),
    y: 8 + (1 - value / max) * (height - 16),
  }));
  const last = points[points.length - 1];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className='h-20 w-full'
      role='img'
      aria-label='Biểu đồ đường'
    >
      <path d={smoothPath(points)} fill='none' stroke={color} strokeWidth='2' />
      {points.map((point, index) => (
        <circle key={index} cx={point.x} cy={point.y} r='6' fill='transparent'>
          <title>{`${labels[index] || ''}: ${data[index]}`}</title>
        </circle>
      ))}
      {last && (
        <circle cx={last.x} cy={last.y} r='3.5' fill='#fff' stroke={color} strokeWidth='2' />
      )}
    </svg>
  );
}

export function Donut({
  percent,
  centerTop,
  centerBottom,
  color = '#4f46e5',
  restColor = '#d1d5db',
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div className='relative h-28 w-28 flex-shrink-0'>
      <svg
        viewBox='0 0 100 100'
        className='h-full w-full -rotate-90'
        role='img'
        aria-label={`${percent}%`}
      >
        <circle cx='50' cy='50' r={radius} fill='none' stroke={restColor} strokeWidth='12' />
        <circle
          cx='50'
          cy='50'
          r={radius}
          fill='none'
          stroke={color}
          strokeWidth='12'
          strokeLinecap='round'
          strokeDasharray={`${filled} ${circumference}`}
        />
      </svg>
      <div className='absolute inset-0 flex flex-col items-center justify-center'>
        <span className='text-xl font-bold text-gray-800'>{centerTop}</span>
        <span className='text-[10px] text-gray-500'>{centerBottom}</span>
      </div>
    </div>
  );
}
