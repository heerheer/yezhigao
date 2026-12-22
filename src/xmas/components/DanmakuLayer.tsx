import React, { useMemo } from 'react';
import type { XmasDanmaku } from '../types';
import { DoodleAvatar } from './DoodleAvatar';

interface DanmakuLayerProps {
  items: XmasDanmaku[];
  visible: boolean;
}

const LANE_CONFIGS = [
  { topPct: 14, duration: 16, tilt: -2.2 },
  { topPct: 33, duration: 19, tilt: 2.8 },
  { topPct: 53, duration: 15, tilt: -1.8 },
  { topPct: 72, duration: 18, tilt: 1.5 },
];

export const DanmakuLayer: React.FC<DanmakuLayerProps> = ({ items, visible }) => {
  const lanes = useMemo(() => {
    const grouped: XmasDanmaku[][] = LANE_CONFIGS.map(() => []);
    const capped = items.slice(0, 16);
    capped.forEach((item, idx) => {
      grouped[idx % LANE_CONFIGS.length].push(item);
    });
    return grouped;
  }, [items]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-6 bottom-12 z-30 overflow-hidden"
      aria-label="圣诞祝福弹幕"
    >
      {lanes.map((laneItems, laneIdx) => {
        const cfg = LANE_CONFIGS[laneIdx];
        return (
          <div
            key={laneIdx}
            className="absolute inset-x-0"
            style={{ top: `${cfg.topPct}%` }}
          >
            {laneItems.map((dm, itemIdx) => {
              // Newly posted user danmaku starts immediately from the right edge (0s delay)
              const delay =
                dm.isMine && itemIdx === 0
                  ? 0
                  : -(itemIdx * (cfg.duration / Math.max(laneItems.length, 1)) + laneIdx * 2.1);

              return (
                <div
                  key={dm.id}
                  className="xmas-danmaku-item absolute left-0 top-0"
                  style={
                    {
                      '--dm-dur': `${cfg.duration + (itemIdx % 2) * 2.5}s`,
                      '--dm-delay': `${delay}s`,
                    } as React.CSSProperties
                  }
                >
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                      dm.isMine
                        ? 'bg-[#CCFF00] text-[#111111]'
                        : 'bg-white/95 text-[#111111]'
                    }`}
                    style={{
                      transform: `rotate(${cfg.tilt}deg)`,
                      boxShadow: dm.isMine
                        ? '3px 3px 0 #FF2E3B'
                        : '2px 2px 0 #111111',
                    }}
                  >
                    <DoodleAvatar avatarId={dm.avatarId} size={20} />
                    <span className="max-w-[210px] truncate">{dm.text}</span>
                    {dm.isMine && (
                      <span className="rounded bg-[#111111] px-1 py-0.5 text-[9px] font-black leading-none text-[#CCFF00]">
                        我
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
