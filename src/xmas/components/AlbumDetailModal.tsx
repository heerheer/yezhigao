import React from 'react';
import { Check, Sparkles, Vote, X } from 'lucide-react';
import type { XmasAlbumRanked } from '../types';

interface AlbumDetailModalProps {
  album: XmasAlbumRanked | null;
  myVoteAlbumId: string | null;
  submitting: boolean;
  onClose: () => void;
  onVote: (albumId: string) => void;
  onOpenAllVotes: () => void;
  onOpenPoster: () => void;
}

export const AlbumDetailModal: React.FC<AlbumDetailModalProps> = ({
  album,
  myVoteAlbumId,
  submitting,
  onClose,
  onVote,
  onOpenAllVotes,
  onOpenPoster,
}) => {
  if (!album) return null;

  const isMyVote = myVoteAlbumId === album.id;
  const hasVotedOther = Boolean(myVoteAlbumId && myVoteAlbumId !== album.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xmas-album-detail-title"
    >
      <div
        className="xmas-pop-in w-full max-w-[390px] rounded-3xl border-[3px] border-[#111111] bg-[#FAFAFA] p-5 text-[#111111]"
        style={{ boxShadow: '6px 6px 0 #111111' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶栏 */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-[#111111]/12">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#555555]">
            <span className="text-[#FF2E3B] tabular-nums">TOP #{album.rank}</span>
            <span aria-hidden="true">·</span>
            <span>{album.id}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#111111]">{album.votes} 票</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭专辑详情"
            className="min-w-[40px] min-h-[40px] -mr-1.5 inline-flex items-center justify-center rounded-xl border-2 border-[#111111] bg-white hover:bg-[#CCFF00] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 封面与信息 */}
        <div className="mt-4 flex gap-4 items-start">
          <div
            className="w-24 h-24 shrink-0 overflow-hidden rounded-2xl border-[2.5px] border-[#111111] bg-[#111111]"
            style={{ boxShadow: '3px 3px 0 #111111' }}
          >
            <img
              src={album.coverImage}
              alt={album.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3
              id="xmas-album-detail-title"
              className="text-base font-black leading-snug text-[#111111]"
            >
              {album.title}
            </h3>
            <p className="mt-1 text-xs font-medium text-[#555555] truncate">
              {album.artist}
            </p>
            <p className="mt-2 text-xs text-[#333333] leading-relaxed">
              主打：{album.leadTrack}
            </p>
            <p className="mt-1 text-[11px] font-mono text-[#666666]">
              甜度：{album.sweetness}
            </p>
          </div>
        </div>

        {/* 投票操作区 */}
        <div className="mt-5 flex flex-col gap-2.5">
          {!myVoteAlbumId && (
            <button
              type="button"
              disabled={submitting}
              onClick={() => onVote(album.id)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#111111] bg-[#CCFF00] px-4 py-2.5 text-sm font-black text-[#111111] whitespace-nowrap transition-transform active:scale-[0.98] disabled:opacity-60"
              style={{ boxShadow: '3px 3px 0 #111111' }}
            >
              <Vote className="w-4 h-4" />
              <span>{submitting ? '正在计票...' : '把唯一一票投给它！'}</span>
            </button>
          )}

          {isMyVote && (
            <button
              type="button"
              onClick={onOpenPoster}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#111111] bg-[#CCFF00] px-4 py-2.5 text-sm font-black text-[#111111] whitespace-nowrap transition-transform active:scale-[0.98]"
              style={{ boxShadow: '3px 3px 0 #111111' }}
            >
              <Check className="w-4 h-4" />
              <span>已投此专辑 · 去生成专属圣诞海报</span>
            </button>
          )}

          {hasVotedOther && (
            <div className="rounded-xl border-2 border-dashed border-[#111111]/40 bg-white px-3.5 py-2.5 text-center text-xs font-medium text-[#555555]">
              你已投出本设备唯一一票，可以去分享海报拉群友来投！
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenAllVotes}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border-2 border-[#111111] bg-white px-3 text-xs font-bold text-[#111111] whitespace-nowrap hover:bg-[#FFF099] transition-colors"
            >
              查看 16 张完整榜
            </button>
            <button
              type="button"
              onClick={onOpenPoster}
              className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border-2 border-[#111111] bg-[#111111] px-3 text-xs font-bold text-[#CCFF00] whitespace-nowrap hover:bg-[#222222] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>生成分享海报</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
