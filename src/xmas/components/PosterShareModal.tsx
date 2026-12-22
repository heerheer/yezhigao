import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Loader2, RefreshCw, X } from 'lucide-react';
import { XMAS_SHARE_URL } from '../data';
import { renderXmasPosterPng } from '../poster';
import type { PosterTemplate, XmasAlbumRanked, XmasDanmaku } from '../types';

interface PosterShareModalProps {
  open: boolean;
  topTen: XmasAlbumRanked[];
  myVotedAlbum: XmasAlbumRanked | null;
  myBlessing: XmasDanmaku | null;
  totalVotes: number;
  onClose: () => void;
  onPosterReady?: () => void;
}

export const PosterShareModal: React.FC<PosterShareModalProps> = ({
  open,
  topTen,
  myVotedAlbum,
  myBlessing,
  totalVotes,
  onClose,
  onPosterReady,
}) => {
  const [template, setTemplate] = useState<PosterTemplate>('tree');
  const [posterDataUrl, setPosterDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined' &&
    window.location.hostname.includes('ye.realme.top')
      ? `${window.location.origin}/xmas`
      : XMAS_SHARE_URL;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setErrorMsg('');

    renderXmasPosterPng({
      template,
      topTen,
      myVotedAlbum,
      myBlessing,
      totalVotes,
      shareUrl,
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setPosterDataUrl(dataUrl);
          setLoading(false);
          onPosterReady?.();
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg('海报生成遇到一点小插曲，点重试再来一次');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, template, topTen, myVotedAlbum, myBlessing, totalVotes, shareUrl]);

  if (!open) return null;

  const handleCopyShareText = async () => {
    const albumNote = myVotedAlbum
      ? `我已把椰诞唯一一票投给《${myVotedAlbum.shortTitle}》！`
      : `《${topTen[0]?.shortTitle || '三万孤单'}》正在卫冕椰诞树顶！`;
    const blessingNote = myBlessing ? `我的祝福：「${myBlessing.text}」` : '';
    const copyText = `椰汁糕唱片 2026 椰诞树活动来啦！${albumNote}${blessingNote} 快来投票、发弹幕、拆百万黑魂礼盒：${shareUrl}`;

    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = copyText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        // ignore
      }
      document.body.removeChild(ta);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setErrorMsg('');
    renderXmasPosterPng({
      template,
      topTen,
      myVotedAlbum,
      myBlessing,
      totalVotes,
      shareUrl,
    })
      .then((url) => {
        setPosterDataUrl(url);
        setLoading(false);
      })
      .catch(() => {
        setErrorMsg('生成失败，请刷新重试');
        setLoading(false);
      });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xmas-poster-modal-title"
    >
      <div
        className="xmas-pop-in flex flex-col w-full max-w-[440px] max-h-[92dvh] rounded-t-3xl sm:rounded-3xl border-t-[3px] sm:border-[3px] border-[#111111] bg-[#FAFAFA] text-[#111111] overflow-hidden"
        style={{ boxShadow: '0 -4px 0 #111111' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部标题 + 模板切换 */}
        <div className="px-5 pt-3 pb-3 border-b-2 border-[#111111] bg-white">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[#111111]/20 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="xmas-poster-modal-title"
                className="text-lg font-black tracking-tight"
              >
                微信分享海报 / 椰诞贺卡
              </h2>
              <p className="text-xs text-[#555555]">
                内含 ye.realme.top/xmas 扫码二维码
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭分享海报窗口"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FAFAFA] hover:bg-[#CCFF00]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 双模板切换按钮 */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 p-1 rounded-xl border-2 border-[#111111] bg-[#F2F2F2]">
            <button
              type="button"
              onClick={() => setTemplate('tree')}
              className={`min-h-[38px] rounded-lg px-2 text-xs font-black whitespace-nowrap transition-colors ${
                template === 'tree'
                  ? 'bg-[#111111] text-[#CCFF00]'
                  : 'text-[#444444] hover:text-[#111111]'
              }`}
            >
              全景椰诞树榜单版
            </button>
            <button
              type="button"
              onClick={() => setTemplate('card')}
              className={`min-h-[38px] rounded-lg px-2 text-xs font-black whitespace-nowrap transition-colors ${
                template === 'card'
                  ? 'bg-[#111111] text-[#CCFF00]'
                  : 'text-[#444444] hover:text-[#111111]'
              }`}
            >
              个人祝福贺卡版
            </button>
          </div>
        </div>

        {/* 核心 <img> 展示区（确保微信内置浏览器可直接长按保存或转发） */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col items-center">
          <div
            className="relative w-full max-w-[290px] aspect-[900/1420] rounded-2xl border-2 border-[#111111] bg-white overflow-hidden flex items-center justify-center"
            style={{ boxShadow: '4px 4px 0 #111111' }}
          >
            {loading && (
              <div className="flex flex-col items-center gap-2 text-xs font-bold text-[#555555]">
                <Loader2 className="w-6 h-6 animate-spin text-[#111111]" />
                <span>正在压制 2026 椰诞海报…</span>
              </div>
            )}

            {!loading && errorMsg && (
              <div className="p-4 text-center space-y-3">
                <p className="text-xs font-bold text-[#FF2E3B]">{errorMsg}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#CCFF00] px-3 py-2 text-xs font-black"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>重新生成</span>
                </button>
              </div>
            )}

            {!loading && !errorMsg && posterDataUrl && (
              <img
                src={posterDataUrl}
                alt={
                  template === 'tree'
                    ? '2026 椰汁糕唱片椰诞树 Top 10 活动分享海报（长按保存转发）'
                    : '2026 椰汁糕唱片个人椰诞祝福贺卡（长按保存转发）'
                }
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain block"
              />
            )}
          </div>

          <p className="mt-3 text-center text-xs font-black text-[#111111]">
            长按上方海报图片即可保存相册，或直接转发微信好友 / 群聊
          </p>
        </div>

        {/* 底部辅助操作 */}
        <div className="px-5 py-3 border-t-2 border-[#111111] bg-white grid grid-cols-2 gap-2.5 pb-[max(14px,env(safe-area-inset-bottom))]">
          <a
            href={posterDataUrl || '#'}
            download={`yezhigao-xmas-2026-${template}.png`}
            onClick={(e) => {
              if (!posterDataUrl) e.preventDefault();
            }}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#CCFF00] px-3 text-xs font-black text-[#111111] whitespace-nowrap transition-transform active:scale-95 ${
              !posterDataUrl ? 'opacity-50 pointer-events-none' : ''
            }`}
            style={{ boxShadow: '2px 2px 0 #111111' }}
          >
            <Download className="w-4 h-4" />
            <span>保存原图 PNG</span>
          </a>

          <button
            type="button"
            onClick={handleCopyShareText}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#111111] px-3 text-xs font-black text-[#CCFF00] whitespace-nowrap transition-transform active:scale-95"
            style={{ boxShadow: '2px 2px 0 #555555' }}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>已复制群聊文案</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>复制分享文案</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
