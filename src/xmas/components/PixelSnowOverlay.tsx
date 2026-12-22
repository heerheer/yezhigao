import React from 'react';

interface SnowflakeSpec {
  id: number;
  leftPct: number;
  size: number;
  duration: number;
  delay: number;
}

const FLAKES: SnowflakeSpec[] = [
  { id: 1, leftPct: 6, size: 36, duration: 15, delay: -2 },
  { id: 2, leftPct: 22, size: 22, duration: 12, delay: -8 },
  { id: 3, leftPct: 78, size: 40, duration: 16, delay: -5 },
  { id: 4, leftPct: 88, size: 32, duration: 13.5, delay: -11 },
  { id: 5, leftPct: 12, size: 28, duration: 17, delay: -9 },
  { id: 6, leftPct: 66, size: 20, duration: 11.5, delay: -3 },
  { id: 7, leftPct: 42, size: 18, duration: 14.5, delay: -6.5 },
  { id: 8, leftPct: 92, size: 24, duration: 18, delay: -14 },
];

/**
 * 像素风荧光绿雪花 + 红色星点（还原手稿标志性像素雪花元素）
 */
export const PixelSnowflakeSvg: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    shapeRendering="crispEdges"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* 红色像素星点 */}
    <rect x="4" y="3" width="2" height="2" fill="#FF2E3B" />
    <rect x="19" y="5" width="2" height="2" fill="#FF2E3B" />
    <rect x="3" y="18" width="2" height="2" fill="#FF2E3B" />
    <rect x="19" y="19" width="2" height="2" fill="#FF2E3B" />
    {/* 黑色外描边 */}
    <rect x="10" y="1" width="4" height="22" fill="#111111" />
    <rect x="1" y="10" width="22" height="4" fill="#111111" />
    <rect x="5" y="5" width="4" height="4" fill="#111111" />
    <rect x="15" y="5" width="4" height="4" fill="#111111" />
    <rect x="5" y="15" width="4" height="4" fill="#111111" />
    <rect x="15" y="15" width="4" height="4" fill="#111111" />
    <rect x="8" y="3" width="8" height="3" fill="#111111" />
    <rect x="8" y="18" width="8" height="3" fill="#111111" />
    <rect x="3" y="8" width="3" height="8" fill="#111111" />
    <rect x="18" y="8" width="3" height="8" fill="#111111" />
    {/* 酸橙黄绿核心像素 */}
    <rect x="11" y="2" width="2" height="20" fill="#CCFF00" />
    <rect x="2" y="11" width="20" height="2" fill="#CCFF00" />
    <rect x="6" y="6" width="2" height="2" fill="#CCFF00" />
    <rect x="16" y="6" width="2" height="2" fill="#CCFF00" />
    <rect x="6" y="16" width="2" height="2" fill="#CCFF00" />
    <rect x="16" y="16" width="2" height="2" fill="#CCFF00" />
    <rect x="9" y="4" width="6" height="1" fill="#FFF099" />
    <rect x="9" y="19" width="6" height="1" fill="#FFF099" />
    <rect x="4" y="9" width="1" height="6" fill="#FFF099" />
    <rect x="19" y="9" width="1" height="6" fill="#FFF099" />
    <rect x="11" y="11" width="2" height="2" fill="#FFFFFF" />
  </svg>
);

export const PixelSnowOverlay: React.FC = () => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* 固定在树两侧的 3 枚大号手稿感像素雪花装饰 */}
      <div className="absolute left-3 top-[16%] opacity-95 -rotate-6">
        <PixelSnowflakeSvg size={42} />
      </div>
      <div className="absolute right-3 top-[10%] opacity-95 rotate-12">
        <PixelSnowflakeSvg size={44} />
      </div>
      <div className="absolute right-2 top-[43%] opacity-90 -rotate-12">
        <PixelSnowflakeSvg size={38} />
      </div>

      {/* 动态飘落的像素雪花 */}
      {FLAKES.map((flake) => (
        <div
          key={flake.id}
          className="xmas-snow-flake absolute top-0"
          style={
            {
              left: `${flake.leftPct}%`,
              '--snow-dur': `${flake.duration}s`,
              '--snow-delay': `${flake.delay}s`,
            } as React.CSSProperties
          }
        >
          <PixelSnowflakeSvg size={flake.size} />
        </div>
      ))}
    </div>
  );
};
