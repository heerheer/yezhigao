import React, { useState } from 'react';
import { Flame, Share2, X } from 'lucide-react';
import { POIZON_DARKSOULS_IMAGE } from '../data';

interface DarkSoulsPrankModalProps {
  open: boolean;
  openCount: number;
  onClose: () => void;
  onSharePrank: () => void;
}

export const DarkSoulsPrankModal: React.FC<DarkSoulsPrankModalProps> = ({
  open,
  openCount,
  onClose,
  onSharePrank,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-[2px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xmas-prank-title"
    >
      <div
        className="xmas-pop-in relative w-full max-w-[388px] rounded-3xl border-[3px] border-[#111111] bg-[#FAFAFA] overflow-hidden text-[#111111]"
        style={{ boxShadow: '6px 6px 0 #111111' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 得物青色 + 黑魂顶条 */}
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-[#111111] bg-[#1BA9B5] px-4 py-3 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <Flame className="w-4 h-4 text-[#CCFF00] shrink-0" />
            <span className="font-mono text-xs font-black tracking-wider truncate">
              POIZON × DARK SOULS 圣诞特供
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭礼盒弹窗"
            className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl border-2 border-[#111111] bg-white text-[#111111] hover:bg-[#CCFF00] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 text-center">
          <h2
            id="xmas-prank-title"
            className="text-[21px] font-black leading-tight tracking-tight text-[#111111]"
            style={{ textWrap: 'balance' }}
          >
            椰汁糕送出百万份黑魂礼盒！
          </h2>

          {/* 得物青色礼盒 + 黑魂封条恶搞图 */}
          <div className="relative mx-auto mt-4 w-56 h-56 rounded-2xl border-[2.5px] border-[#111111] bg-white overflow-hidden flex items-center justify-center" style={{ boxShadow: '4px 4px 0 #111111' }}>
            {!imgFailed ? (
              <img
                src={POIZON_DARKSOULS_IMAGE}
                alt="得物 POIZON 青色礼盒缠绕 DARK SOULS 黑魂封条与易碎贴纸"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-4 bg-[#1BA9B5] w-full h-full text-white">
                <span className="font-mono text-2xl font-black tracking-widest">POIZON</span>
                <span className="mt-2 bg-[#111111] px-3 py-1 font-mono text-xs font-bold text-white">
                  DARK SOULS · 黑魂封条
                </span>
                <span className="mt-2 bg-[#FF2E3B] px-2 py-0.5 text-[10px] font-bold">
                  FRAGILE 易碎
                </span>
              </div>
            )}

            {/* 恶搞鉴定印章 */}
            <div
              className="pointer-events-none absolute top-2 right-2 rotate-12 rounded-lg border-2 border-[#111111] bg-[#FF2E3B] px-2 py-0.5 text-[10px] font-black text-white"
              style={{ boxShadow: '2px 2px 0 #111111' }}
            >
              YOU DIED
            </div>
          </div>

          <p className="mt-4 text-xs font-bold leading-relaxed text-[#333333]">
            检测到群友手速过快！已通过得物 4°C 冷链为您加急发出一百万份《黑魂受苦典藏礼盒》（货到付款 · 附赠篝火一根，保真不包过关）。
          </p>

          <p className="mt-2 font-mono text-[11px] font-bold text-[#1BA9B5] tabular-nums">
            本设备已中招拆盒 {openCount} 次 · 建议转发群聊拉群友一起受苦
          </p>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={onSharePrank}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#111111] bg-[#CCFF00] px-4 text-sm font-black text-[#111111] whitespace-nowrap transition-transform active:scale-[0.98]"
              style={{ boxShadow: '3px 3px 0 #111111' }}
            >
              <Share2 className="w-4 h-4" />
              <span>不能我一个人受苦 · 生成分享海报</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] inline-flex items-center justify-center rounded-2xl border-2 border-[#111111] bg-white px-4 text-xs font-black text-[#111111] whitespace-nowrap hover:bg-[#F3F4F6] transition-colors"
            >
              含泪签收（继续逛圣诞树）
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
