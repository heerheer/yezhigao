import React, { useMemo, useState } from 'react';
import { Check, RotateCcw, Search, Sparkles, Vote, X } from 'lucide-react';
import { XMAS_API_CONFIG } from '../api';
import type { XmasAlbumRanked } from '../types';

interface VoteDrawerProps {
  open: boolean;
  albums: XmasAlbumRanked[];
  totalVotes: number;
  myVoteAlbumId: string | null;
  submitting: boolean;
  onClose: () => void;
  onVote: (albumId: string) => void;
  onResetMockVote: () => void;
  onOpenPoster: () => void;
}

export const VoteDrawer: React.FC<VoteDrawerProps> = ({
  open,
  albums,
  totalVotes,
  myVoteAlbumId,
  submitting,
  onClose,
  onVote,
  onResetMockVote,
  onOpenPoster,
}) => {
  const [tab, setTab] = useState<'all' | 'top10' | 'challengers'>('all');
  const [query, setQuery] = useState('');

  const maxVotes = useMemo(
    () => Math.max(1, ...albums.map((a) => a.votes)),
    [albums]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return albums.filter((album) => {
      if (tab === 'top10' && album.rank > 10) return false;
      if (tab === 'challengers' && album.rank <= 10) return false;
      if (!q) return true;
      return (
        album.title.toLowerCase().includes(q) ||
        album.shortTitle.toLowerCase().includes(q) ||
        album.artist.toLowerCase().includes(q) ||
        album.id.toLowerCase().includes(q)
      );
    });
  }, [albums, tab, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xmas-vote-drawer-title"
    >
      <div
        className="xmas-pop-in flex flex-col w-full max-w-[460px] max-h-[86dvh] rounded-t-3xl sm:rounded-3xl border-t-[3px] sm:border-[3px] border-[#111111] bg-[#FAFAFA] text-[#111111] overflow-hidden"
        style={{ boxShadow: '0 -4px 0 #111111' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 拖拽条 + 头部 */}
        <div className="px-5 pt-3 pb-3 border-b-2 border-[#111111] bg-white">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[#111111]/20 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="xmas-vote-drawer-title"
                className="text-lg font-black tracking-tight text-[#111111]"
              >
                2026 圣诞树专辑投票榜
              </h2>
              <p className="mt-0.5 text-xs text-[#555555] tabular-nums">
                16 张候选 · 前 10 名实时挂上圣诞树 · 共 {totalVotes} 票
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭投票榜单"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FAFAFA] hover:bg-[#CCFF00] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 筛选分段 + 搜索 */}
          <div className="mt-3 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 p-1 rounded-xl border-2 border-[#111111] bg-[#F2F2F2]">
              {(
                [
                  ['all', '全部 16 张'],
                  ['top10', '树上 Top 10'],
                  ['challengers', '冲榜候选'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`flex-1 min-h-[36px] rounded-lg px-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    tab === key
                      ? 'bg-[#111111] text-[#CCFF00]'
                      : 'text-[#444444] hover:text-[#111111]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜专辑名 / 艺名（如 三万孤单、牛马）"
                className="w-full min-h-[42px] rounded-xl border-2 border-[#111111] bg-white pl-9 pr-3 text-xs font-medium text-[#111111] placeholder:text-[#888888] focus:outline-none focus:bg-[#FFFDF0]"
              />
            </div>
          </div>
        </div>

        {/* 列表区域 */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs font-medium text-[#666666]">
              没找到匹配的恶搞专辑，换个关键词试试？
            </div>
          ) : (
            filtered.map((album) => {
              const isMine = myVoteAlbumId === album.id;
              const isInTree = album.rank <= 10;
              const barWidth = Math.max(8, Math.round((album.votes / maxVotes) * 100));

              return (
                <div
                  key={album.id}
                  className={`flex items-center gap-3 rounded-2xl border-2 border-[#111111] p-2.5 transition-colors ${
                    isMine
                      ? 'bg-[#F4FFD1]'
                      : isInTree
                      ? 'bg-white'
                      : 'bg-[#F5F5F5]'
                  }`}
                  style={{ boxShadow: '2.5px 2.5px 0 #111111' }}
                >
                  {/* 名次 */}
                  <div className="w-7 text-center shrink-0">
                    <span
                      className={`font-mono text-sm font-black tabular-nums ${
                        album.rank === 1
                          ? 'text-[#FF2E3B]'
                          : album.rank <= 3
                          ? 'text-[#111111]'
                          : album.rank <= 10
                          ? 'text-[#333333]'
                          : 'text-[#888888]'
                      }`}
                    >
                      #{album.rank}
                    </span>
                  </div>

                  {/* 方形封面 */}
                  <div className="w-12 h-12 shrink-0 overflow-hidden rounded-xl border-2 border-[#111111] bg-[#111111]">
                    <img
                      src={album.coverImage}
                      alt={album.shortTitle}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  {/* 标题 + 票数进度条 */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-black text-[#111111]">
                        {album.shortTitle}
                      </p>
                      {album.rank === 1 && (
                        <span className="text-[10px] font-bold text-[#FF2E3B] shrink-0">
                          树顶
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-[#666666]">
                      {album.artist}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#111111] bg-white">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor:
                              album.rank === 1
                                ? '#FF2E3B'
                                : isInTree
                                ? '#CCFF00'
                                : '#D4D4D8',
                          }}
                        />
                      </div>
                      <span className="font-mono text-[11px] font-bold text-[#111111] tabular-nums shrink-0">
                        {album.votes} 票
                      </span>
                    </div>
                  </div>

                  {/* 投票按钮 */}
                  <button
                    type="button"
                    disabled={submitting || Boolean(myVoteAlbumId)}
                    onClick={() => onVote(album.id)}
                    className={`min-h-[40px] px-3 rounded-xl border-2 border-[#111111] text-xs font-black whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-transform active:scale-95 ${
                      isMine
                        ? 'bg-[#111111] text-[#CCFF00]'
                        : myVoteAlbumId
                        ? 'bg-[#E5E5E5] text-[#777777] border-[#999999] cursor-not-allowed'
                        : 'bg-[#CCFF00] text-[#111111] hover:bg-[#FFF099]'
                    }`}
                  >
                    {isMine ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已投</span>
                      </>
                    ) : (
                      <>
                        <Vote className="w-3.5 h-3.5" />
                        <span>投票</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* 底部状态条 */}
        <div className="px-5 py-3 border-t-2 border-[#111111] bg-white flex items-center justify-between gap-2 pb-[max(12px,env(safe-area-inset-bottom))]">
          {myVoteAlbumId ? (
            <>
              <button
                type="button"
                onClick={onOpenPoster}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#CCFF00] px-3 text-xs font-black text-[#111111] whitespace-nowrap"
                style={{ boxShadow: '2px 2px 0 #111111' }}
              >
                <Sparkles className="w-4 h-4" />
                <span>已投票 · 立刻生成圣诞分享海报</span>
              </button>
              {XMAS_API_CONFIG.useMock && (
                <button
                  type="button"
                  onClick={onResetMockVote}
                  title="仅本地 Mock 模式下用于重置重投测试"
                  className="min-h-[44px] px-2.5 inline-flex items-center gap-1 rounded-xl border-2 border-[#111111]/30 bg-[#FAFAFA] text-[11px] font-bold text-[#666666] whitespace-nowrap hover:border-[#111111] hover:text-[#111111]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重测</span>
                </button>
              )}
            </>
          ) : (
            <p className="w-full text-center text-xs font-medium text-[#555555]">
              免登录防刷规则：每台设备限投 1 票，投完实时刷新 Top 10 圣诞树
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
