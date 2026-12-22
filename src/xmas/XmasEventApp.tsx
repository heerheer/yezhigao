import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Gift,
  MessageSquare,
  MessageSquareOff,
  QrCode,
  Sparkles,
  Volume2,
  VolumeX,
  Vote,
} from 'lucide-react';
import { XmasApiService } from './api';
import { AlbumDetailModal } from './components/AlbumDetailModal';
import { AlbumPyramidTree } from './components/AlbumPyramidTree';
import { BlessingDrawer } from './components/BlessingDrawer';
import { DanmakuLayer } from './components/DanmakuLayer';
import { DoodleAvatar } from './components/DoodleAvatar';
import { DarkSoulsPrankModal } from './components/DarkSoulsPrankModal';
import { GiftPileFloor } from './components/GiftPileFloor';
import { PixelSnowOverlay } from './components/PixelSnowOverlay';
import { PosterShareModal } from './components/PosterShareModal';
import { VoteDrawer } from './components/VoteDrawer';
import { xmasSound } from './sound';
import type { AvatarPresetId, XmasAlbumRanked, XmasEventState } from './types';

interface XmasEventAppProps {
  onExit: () => void;
}

interface ToastState {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const XmasEventApp: React.FC<XmasEventAppProps> = ({ onExit }) => {
  const [state, setState] = useState<XmasEventState | null>(null);
  const [loadError, setLoadError] = useState('');
  const [danmakuVisible, setDanmakuVisible] = useState(true);
  const [muted, setMuted] = useState(() => xmasSound.isMuted());

  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [voteDrawerOpen, setVoteDrawerOpen] = useState(false);
  const [blessingDrawerOpen, setBlessingDrawerOpen] = useState(false);
  const [prankModalOpen, setPrankModalOpen] = useState(false);
  const [posterModalOpen, setPosterModalOpen] = useState(false);

  const [submittingVote, setSubmittingVote] = useState(false);
  const [submittingBlessing, setSubmittingBlessing] = useState(false);
  const [highlightedAlbumId, setHighlightedAlbumId] = useState<string | null>(null);
  const [prankCount, setPrankCount] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      const id = Date.now();
      setToast({ id, text, actionLabel, onAction });
      window.setTimeout(() => {
        setToast((curr) => (curr && curr.id === id ? null : curr));
      }, 4200);
    },
    []
  );

  const loadInitialState = useCallback(async () => {
    try {
      setLoadError('');
      const data = await XmasApiService.getState();
      setState(data);
    } catch {
      setLoadError('活动数据加载失败，请稍后重试');
    }
  }, []);

  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

  const topTen = useMemo(
    () => (state ? state.albums.slice(0, 10) : []),
    [state]
  );

  const myVotedAlbum = useMemo(() => {
    if (!state || !state.myVoteAlbumId) return null;
    return state.albums.find((a) => a.id === state.myVoteAlbumId) ?? null;
  }, [state]);

  const selectedAlbum = useMemo(() => {
    if (!state || !selectedAlbumId) return null;
    return state.albums.find((a) => a.id === selectedAlbumId) ?? null;
  }, [state, selectedAlbumId]);

  const handleToggleMute = () => {
    const nextMuted = xmasSound.toggleMute();
    setMuted(nextMuted);
  };

  const handleToggleDanmaku = () => {
    xmasSound.playTap();
    setDanmakuVisible((v) => !v);
  };

  const handleSelectTreeAlbum = (album: XmasAlbumRanked) => {
    xmasSound.playTap();
    setSelectedAlbumId(album.id);
  };

  const handleVote = async (albumId: string) => {
    if (!state || submittingVote) return;
    setSubmittingVote(true);
    try {
      const res = await XmasApiService.submitVote({
        albumId,
        deviceFingerprint: state.deviceFingerprint,
      });
      setState(res.state);

      if (!res.ok) {
        xmasSound.playTap();
        showToast(res.message || '你已经投过票啦！');
        return;
      }

      xmasSound.playVoteSuccess();
      setSelectedAlbumId(null);
      setVoteDrawerOpen(false);
      setHighlightedAlbumId(albumId);
      window.setTimeout(() => {
        setHighlightedAlbumId((curr) => (curr === albumId ? null : curr));
      }, 1500);

      const voted = res.state.albums.find((a) => a.id === albumId);
      const rankNote =
        res.previousRank && res.newRank && res.newRank < res.previousRank
          ? `排名飙升至 #${res.newRank}！`
          : `稳居第 #${voted?.rank ?? 1} 名！`;

      showToast(
        `投票成功！《${voted?.shortTitle || ''}》${rankNote}`,
        '生成海报',
        () => setPosterModalOpen(true)
      );
    } finally {
      setSubmittingVote(false);
    }
  };

  const handleResetMockVote = () => {
    xmasSound.playTap();
    const next = XmasApiService.resetLocalMockVote();
    setState(next);
    showToast('已重置本地 Mock 投票状态，可重新测试投票');
  };

  const handlePostBlessing = async (payload: {
    nickname: string;
    avatarId: AvatarPresetId;
    text: string;
  }) => {
    if (!state || submittingBlessing) return;
    setSubmittingBlessing(true);
    try {
      const res = await XmasApiService.postDanmaku({
        ...payload,
        deviceFingerprint: state.deviceFingerprint,
      });
      setState(res.state);
      if (res.ok) {
        xmasSound.playDanmakuSend();
        setDanmakuVisible(true);
        setBlessingDrawerOpen(false);
        showToast('祝福弹幕已发射上圣诞树！', '生成贺卡', () =>
          setPosterModalOpen(true)
        );
      } else {
        showToast(res.message || '发送失败，请重试');
      }
    } finally {
      setSubmittingBlessing(false);
    }
  };

  const handleOpenPrankGift = () => {
    xmasSound.playDarkSoulsPrank();
    setPrankCount((c) => c + 1);
    setPrankModalOpen(true);
  };

  const handleOpenPoster = () => {
    xmasSound.playTap();
    setSelectedAlbumId(null);
    setVoteDrawerOpen(false);
    setPrankModalOpen(false);
    setPosterModalOpen(true);
  };

  return (
    <div className="xmas-paper-bg min-h-[100dvh] w-full text-[#111111] flex flex-col">
      {/* 紧凑单行顶栏（严格控制高度 <=56px，确保移动端固定元素占比远低于 15%） */}
      <header className="sticky top-0 z-40 h-14 border-b-[2.5px] border-[#111111] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          <button
            type="button"
            onClick={() => {
              xmasSound.playTap();
              onExit();
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#FAFAFA] px-2.5 text-xs font-black text-[#111111] whitespace-nowrap shrink-0 hover:bg-[#CCFF00] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>唱片站</span>
          </button>

          <div className="min-w-0 text-center">
            <h1 className="truncate text-sm sm:text-base font-black tracking-tight text-[#111111]">
              椰汁糕 2026 圣诞树
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleDanmaku}
              aria-label={danmakuVisible ? '隐藏祝福弹幕' : '显示祝福弹幕'}
              aria-pressed={danmakuVisible}
              className={`min-w-[40px] min-h-[40px] px-2 inline-flex items-center justify-center gap-1 rounded-xl border-2 border-[#111111] text-xs font-bold whitespace-nowrap transition-colors ${
                danmakuVisible
                  ? 'bg-[#FFF099] text-[#111111]'
                  : 'bg-white text-[#777777]'
              }`}
            >
              {danmakuVisible ? (
                <MessageSquare className="w-4 h-4" />
              ) : (
                <MessageSquareOff className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">弹幕</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? '开启恶搞音效' : '静音'}
              aria-pressed={!muted}
              className={`min-w-[40px] min-h-[40px] px-2 inline-flex items-center justify-center gap-1 rounded-xl border-2 border-[#111111] text-xs font-bold whitespace-nowrap transition-colors ${
                !muted
                  ? 'bg-[#CCFF00] text-[#111111]'
                  : 'bg-white text-[#777777]'
              }`}
            >
              {muted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">{muted ? '已静音' : '音效'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 轻量浮动提示 Toast */}
      {toast && (
        <div className="fixed top-16 inset-x-3 z-50 flex justify-center pointer-events-none">
          <div
            className="xmas-pop-in pointer-events-auto inline-flex items-center gap-2.5 max-w-[420px] rounded-2xl border-2 border-[#111111] bg-[#111111] px-3.5 py-2 text-xs font-bold text-white"
            style={{ boxShadow: '3px 3px 0 #CCFF00' }}
          >
            <span className="leading-snug">{toast.text}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={toast.onAction}
                className="shrink-0 rounded-lg bg-[#CCFF00] px-2 py-1 text-[11px] font-black text-[#111111] whitespace-nowrap"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 主体：移动端竖屏全画幅 / 桌面端双栏完整展台 */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-3 sm:px-6 sm:py-6 pb-[max(20px,env(safe-area-inset-bottom))]">
        {loadError && !state ? (
          <div className="mx-auto my-12 max-w-sm rounded-3xl border-[3px] border-[#111111] bg-white p-6 text-center xmas-doodle-shadow">
            <p className="text-sm font-black text-[#FF2E3B]">{loadError}</p>
            <button
              type="button"
              onClick={loadInitialState}
              className="mt-4 min-h-[44px] rounded-xl border-2 border-[#111111] bg-[#CCFF00] px-5 text-xs font-black"
            >
              重新加载活动
            </button>
          </div>
        ) : !state ? (
          <div className="mx-auto my-16 flex flex-col items-center gap-3 text-xs font-bold text-[#555555]">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#111111] border-t-[#CCFF00]" />
            <span>正在从 4°C 冷藏室搬出圣诞树…</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 左侧/移动端主舞台：手稿圣诞树 + 弹幕 + 礼盒堆 */}
            <section
              aria-label="Top 10 专辑圣诞树互动主舞台"
              className="lg:col-span-7 relative overflow-hidden rounded-[28px] border-[3px] border-[#111111] bg-[#FAFAFA] px-2.5 pt-3.5 pb-4 sm:px-6 sm:pt-5 sm:pb-6"
              style={{ boxShadow: '5px 5px 0 #111111' }}
            >
              {/* 像素雪花背景层 */}
              <PixelSnowOverlay />

              {/* 顶部极简手绘说明（无胶囊堆砌） */}
              <div className="relative z-20 flex flex-col items-center text-center mb-1">
                <p className="text-[11px] sm:text-xs font-mono font-bold text-[#555555] tabular-nums">
                  ye.realme.top/xmas · 16 选 1 实时排榜 · 累计 {state.totalVotes} 票
                </p>
                <p className="mt-0.5 text-xs sm:text-sm font-black text-[#111111]">
                  扫码选出你的最爱恶搞专辑，把 TA 顶上圣诞树尖
                </p>
              </div>

              {/* 树身 + 弹幕叠层 */}
              <div className="relative z-10">
                <AlbumPyramidTree
                  topTen={topTen}
                  myVoteAlbumId={state.myVoteAlbumId}
                  highlightedAlbumId={highlightedAlbumId}
                  onSelectAlbum={handleSelectTreeAlbum}
                />
                <DanmakuLayer items={state.danmaku} visible={danmakuVisible} />
              </div>

              {/* 树底礼物堆 + 居中悬浮「立刻送出祝福」 */}
              <div className="relative z-20 -mt-2">
                <GiftPileFloor
                  onOpenPrankGift={handleOpenPrankGift}
                  onOpenBlessing={() => {
                    xmasSound.playTap();
                    setBlessingDrawerOpen(true);
                  }}
                />
              </div>

              {/* 底部双快捷按钮：投票排榜 + 生成微信分享海报 */}
              <div className="relative z-20 mt-2.5 grid grid-cols-2 gap-2.5 max-w-[388px] mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    xmasSound.playTap();
                    setVoteDrawerOpen(true);
                  }}
                  className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-2xl border-[2.5px] border-[#111111] px-3 text-xs sm:text-sm font-black whitespace-nowrap transition-transform active:scale-95 ${
                    myVotedAlbum
                      ? 'bg-[#FFF099] text-[#111111]'
                      : 'bg-[#CCFF00] text-[#111111]'
                  }`}
                  style={{ boxShadow: '3px 3px 0 #111111' }}
                >
                  {myVotedAlbum ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span className="truncate max-w-[130px]">
                        已投·看 16 榜
                      </span>
                    </>
                  ) : (
                    <>
                      <Vote className="w-4 h-4 shrink-0" />
                      <span>投最爱专辑</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleOpenPoster}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-2xl border-[2.5px] border-[#111111] bg-[#111111] px-3 text-xs sm:text-sm font-black text-[#CCFF00] whitespace-nowrap transition-transform active:scale-95"
                  style={{ boxShadow: '3px 3px 0 #FF2E3B' }}
                >
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span>生成圣诞海报</span>
                </button>
              </div>
            </section>

            {/* 右侧桌面端 / 移动端下方延展栏：实时 Top 10 榜 + 祝福墙 */}
            <aside className="lg:col-span-5 flex flex-col gap-5">
              {/* 实时 Top 10 专辑榜 */}
              <div
                className="rounded-[24px] border-[3px] border-[#111111] bg-white p-4 sm:p-5"
                style={{ boxShadow: '4px 4px 0 #111111' }}
              >
                <div className="flex items-end justify-between gap-2 pb-3 border-b-2 border-[#111111]">
                  <div>
                    <p className="text-[11px] font-mono font-bold text-[#666666]">
                      LIVE TOP 10 · 实时上树榜
                    </p>
                    <h2 className="text-lg font-black tracking-tight text-[#111111]">
                      当前圣诞树排位
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      xmasSound.playTap();
                      setVoteDrawerOpen(true);
                    }}
                    className="min-h-[38px] rounded-xl border-2 border-[#111111] bg-[#CCFF00] px-3 text-xs font-black text-[#111111] whitespace-nowrap hover:bg-[#FFF099] transition-colors"
                  >
                    全部 16 张 →
                  </button>
                </div>

                <div className="mt-3 divide-y divide-[#111111]/10">
                  {topTen.slice(0, 6).map((album) => {
                    const isMine = state.myVoteAlbumId === album.id;
                    return (
                      <button
                        key={album.id}
                        type="button"
                        onClick={() => handleSelectTreeAlbum(album)}
                        className="w-full min-h-[56px] py-2 px-1 flex items-center gap-3 text-left hover:bg-[#FAFAFA] transition-colors rounded-lg"
                      >
                        <span
                          className={`w-6 text-center font-mono text-sm font-black tabular-nums shrink-0 ${
                            album.rank === 1 ? 'text-[#FF2E3B]' : 'text-[#111111]'
                          }`}
                        >
                          #{album.rank}
                        </span>
                        <img
                          src={album.coverImage}
                          alt={album.shortTitle}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-10 h-10 rounded-lg border-2 border-[#111111] object-cover object-top shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-black text-[#111111]">
                            {album.shortTitle}
                          </p>
                          <p className="truncate text-[11px] text-[#666666]">
                            {album.artist}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-mono text-xs font-black tabular-nums text-[#111111]">
                            {album.votes} 票
                          </span>
                          {isMine && (
                            <span className="block text-[10px] font-black text-[#FF2E3B]">
                              我投的
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 最新群友祝福墙 */}
              <div
                className="rounded-[24px] border-[3px] border-[#111111] bg-white p-4 sm:p-5"
                style={{ boxShadow: '4px 4px 0 #111111' }}
              >
                <div className="flex items-end justify-between gap-2 pb-3 border-b-2 border-[#111111]">
                  <div>
                    <p className="text-[11px] font-mono font-bold text-[#666666] tabular-nums">
                      BLESSING WALL · {state.danmaku.length} 条祝福
                    </p>
                    <h2 className="text-lg font-black tracking-tight text-[#111111]">
                      最新群友弹幕墙
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      xmasSound.playTap();
                      setBlessingDrawerOpen(true);
                    }}
                    className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border-2 border-[#111111] bg-white px-3 text-xs font-black text-[#111111] whitespace-nowrap hover:bg-[#FFF099]"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>写一条</span>
                  </button>
                </div>

                <div className="mt-3 space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {state.danmaku.slice(0, 8).map((dm) => (
                    <div
                      key={dm.id}
                      className={`flex items-start gap-2.5 rounded-2xl border-2 border-[#111111] px-3 py-2 ${
                        dm.isMine ? 'bg-[#F4FFD1]' : 'bg-[#FAFAFA]'
                      }`}
                    >
                      <DoodleAvatar
                        avatarId={dm.avatarId}
                        size={26}
                        className="mt-0.5"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-[#666666] truncate">
                          {dm.nickname}
                        </p>
                        <p className="text-xs font-black text-[#111111] leading-snug break-words">
                          {dm.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 微信扫码裂变呼出条 */}
                <button
                  type="button"
                  onClick={handleOpenPoster}
                  className="mt-4 w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#111111] bg-[#CCFF00] px-4 text-xs font-black text-[#111111] whitespace-nowrap hover:bg-[#FFF099] transition-colors"
                  style={{ boxShadow: '3px 3px 0 #111111' }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>生成带二维码的微信分享海报（长按保存转发）</span>
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* 交互弹窗层 */}
      <AlbumDetailModal
        album={selectedAlbum}
        myVoteAlbumId={state?.myVoteAlbumId ?? null}
        submitting={submittingVote}
        onClose={() => setSelectedAlbumId(null)}
        onVote={handleVote}
        onOpenAllVotes={() => {
          setSelectedAlbumId(null);
          setVoteDrawerOpen(true);
        }}
        onOpenPoster={handleOpenPoster}
      />

      <VoteDrawer
        open={voteDrawerOpen}
        albums={state?.albums ?? []}
        totalVotes={state?.totalVotes ?? 0}
        myVoteAlbumId={state?.myVoteAlbumId ?? null}
        submitting={submittingVote}
        onClose={() => setVoteDrawerOpen(false)}
        onVote={handleVote}
        onResetMockVote={handleResetMockVote}
        onOpenPoster={handleOpenPoster}
      />

      <BlessingDrawer
        open={blessingDrawerOpen}
        submitting={submittingBlessing}
        onClose={() => setBlessingDrawerOpen(false)}
        onSubmit={handlePostBlessing}
      />

      <DarkSoulsPrankModal
        open={prankModalOpen}
        openCount={prankCount}
        onClose={() => setPrankModalOpen(false)}
        onSharePrank={handleOpenPoster}
      />

      <PosterShareModal
        open={posterModalOpen}
        topTen={topTen}
        myVotedAlbum={myVotedAlbum}
        myBlessing={state?.myLastBlessing ?? null}
        totalVotes={state?.totalVotes ?? 0}
        onClose={() => setPosterModalOpen(false)}
        onPosterReady={() => xmasSound.playPosterSnap()}
      />
    </div>
  );
};
