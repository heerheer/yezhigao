import React, { useState } from 'react';

interface GiftPileFloorProps {
  onOpenPrankGift: () => void;
  onOpenBlessing: () => void;
}

interface GiftBoxSpec {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  body: string;
  ribbon: string;
  pattern?: 'stripe' | 'dots' | 'checker';
  rotate?: number;
}

const GIFT_BOXES: GiftBoxSpec[] = [
  // 后排礼盒
  { id: 'g1', x: 18, y: 34, w: 40, h: 46, body: '#E11D48', ribbon: '#FFF099', pattern: 'dots' },
  { id: 'g2', x: 64, y: 18, w: 46, h: 52, body: '#15803D', ribbon: '#FF2E3B', pattern: 'stripe' },
  { id: 'g3', x: 118, y: 8, w: 38, h: 58, body: '#FFFFFF', ribbon: '#15803D' },
  { id: 'g4', x: 158, y: 26, w: 62, h: 46, body: '#166534', ribbon: '#FACC15', pattern: 'stripe' },
  { id: 'g5', x: 224, y: 14, w: 46, h: 56, body: '#D97706', ribbon: '#FF2E3B', pattern: 'dots' },
  { id: 'g6', x: 274, y: 20, w: 48, h: 52, body: '#DC2626', ribbon: '#FFFFFF' },
  { id: 'g7', x: 326, y: 28, w: 44, h: 48, body: '#15803D', ribbon: '#FACC15', pattern: 'checker' },
  // 前排礼盒
  { id: 'g8', x: 4, y: 74, w: 46, h: 44, body: '#18181B', ribbon: '#CCFF00' },
  { id: 'g9', x: 52, y: 66, w: 54, h: 52, body: '#D4A359', ribbon: '#15803D' },
  { id: 'g10', x: 110, y: 76, w: 50, h: 42, body: '#DC2626', ribbon: '#FFFFFF', pattern: 'stripe' },
  { id: 'g11', x: 164, y: 78, w: 54, h: 40, body: '#CCFF00', ribbon: '#FF2E3B' },
  { id: 'g12', x: 222, y: 74, w: 52, h: 44, body: '#EAB308', ribbon: '#15803D' },
  { id: 'g13', x: 278, y: 70, w: 48, h: 48, body: '#1BA9B5', ribbon: '#111111' },
  { id: 'g14', x: 330, y: 74, w: 46, h: 44, body: '#16A34A', ribbon: '#FFFFFF', pattern: 'stripe' },
];

export const GiftPileFloor: React.FC<GiftPileFloorProps> = ({
  onOpenPrankGift,
  onOpenBlessing,
}) => {
  const [shakingId, setShakingId] = useState<string | null>(null);

  const handleGiftTap = (giftId: string) => {
    setShakingId(giftId);
    window.setTimeout(() => {
      setShakingId((curr) => (curr === giftId ? null : curr));
    }, 460);
    onOpenPrankGift();
  };

  return (
    <div className="relative mx-auto w-full max-w-[400px] pt-1 pb-2 select-none">
      {/* 手绘扁平礼盒堆（每个礼盒都可点击触发抖动 + 黑魂整蛊彩蛋） */}
      <div className="relative w-full h-[132px] sm:h-[144px]">
        {GIFT_BOXES.map((box) => {
          const isShaking = shakingId === box.id;
          return (
            <button
              key={box.id}
              type="button"
              onClick={() => handleGiftTap(box.id)}
              aria-label="拆开椰诞礼盒彩蛋"
              title="点我拆椰诞礼盒！"
              className={`absolute cursor-pointer transition-transform duration-150 hover:scale-108 hover:z-20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E3B] ${
                isShaking ? 'xmas-gift-shaking z-30' : ''
              }`}
              style={{
                left: `${(box.x / 382) * 100}%`,
                top: `${(box.y / 128) * 100}%`,
                width: `${(box.w / 382) * 100}%`,
                height: `${(box.h / 128) * 100}%`,
              }}
            >
              <svg
                viewBox="0 0 60 60"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                {/* 蝴蝶结 */}
                <path
                  d="M30 12 C20 1 11 10 22 14 C15 15 17 20 30 14 C43 20 45 15 38 14 C49 10 40 1 30 12 Z"
                  fill={box.ribbon}
                  stroke="#111111"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
                {/* 盒身 */}
                <rect
                  x="4"
                  y="14"
                  width="52"
                  height="42"
                  rx="3"
                  fill={box.body}
                  stroke="#111111"
                  strokeWidth="2.8"
                />
                {/* 图案纹理 */}
                {box.pattern === 'stripe' && (
                  <g opacity="0.28">
                    <line x1="14" y1="16" x2="14" y2="54" stroke="#FFFFFF" strokeWidth="4" />
                    <line x1="46" y1="16" x2="46" y2="54" stroke="#FFFFFF" strokeWidth="4" />
                  </g>
                )}
                {box.pattern === 'dots' && (
                  <g fill="#FFFFFF" opacity="0.55">
                    <circle cx="15" cy="28" r="2.8" />
                    <circle cx="45" cy="28" r="2.8" />
                    <circle cx="15" cy="46" r="2.8" />
                    <circle cx="45" cy="46" r="2.8" />
                  </g>
                )}
                {box.pattern === 'checker' && (
                  <g fill="#111111" opacity="0.24">
                    <rect x="6" y="24" width="12" height="12" />
                    <rect x="42" y="40" width="12" height="12" />
                  </g>
                )}
                {/* 盒盖边 */}
                <rect
                  x="2"
                  y="13"
                  width="56"
                  height="10"
                  rx="2"
                  fill={box.body}
                  stroke="#111111"
                  strokeWidth="2.6"
                />
                {/* 十字丝带 */}
                <rect
                  x="25"
                  y="13"
                  width="10"
                  height="43"
                  fill={box.ribbon}
                  stroke="#111111"
                  strokeWidth="2.2"
                />
                <rect
                  x="4"
                  y="32"
                  width="52"
                  height="8"
                  fill={box.ribbon}
                  stroke="#111111"
                  strokeWidth="2"
                />
              </svg>
            </button>
          );
        })}

        {/* 正上方居中悬浮的主按钮：「立刻送出祝福」（忠实还原手稿） */}
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center pt-3">
          <button
            type="button"
            onClick={onOpenBlessing}
            className="pointer-events-auto group inline-flex items-center justify-center gap-2.5 min-h-[50px] rounded-2xl border-[2.5px] border-[#111111] bg-white px-5 py-2.5 text-[15px] font-black tracking-tight text-[#111111] whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E3B]"
            style={{ boxShadow: '4px 4px 0 #111111' }}
          >
            {/* 手稿风格黑绿像素礼盒图标 */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              className="shrink-0 transition-transform duration-150 group-hover:rotate-[-8deg]"
              aria-hidden="true"
            >
              <path
                d="M12 6C10 2.5 6.5 3.5 8 6.5H16C17.5 3.5 14 2.5 12 6Z"
                fill="#CCFF00"
                stroke="#111111"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <rect
                x="3"
                y="7"
                width="18"
                height="4.5"
                rx="1"
                fill="#111111"
              />
              <rect
                x="4.5"
                y="11.5"
                width="15"
                height="9.5"
                rx="1.5"
                fill="#111111"
              />
              <rect x="10.5" y="7" width="3" height="14" fill="#CCFF00" />
              <rect x="4.5" y="14.5" width="15" height="2.4" fill="#CCFF00" />
            </svg>
            <span>立刻送出祝福</span>
          </button>
        </div>
      </div>

      {/* 极简一行交互提示 */}
      <p className="mt-1 text-center text-[11px] font-medium text-[#555555]">
        点树上封面可投最爱 · 点任意礼盒拆「椰汁糕神秘大礼」
      </p>
    </div>
  );
};
