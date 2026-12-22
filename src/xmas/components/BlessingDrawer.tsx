import React, { useState } from 'react';
import { Dices, Send, X } from 'lucide-react';
import { AVATAR_PRESETS, QUICK_BLESSING_PRESETS } from '../data';
import type { AvatarPresetId } from '../types';
import { DoodleAvatar } from './DoodleAvatar';

interface BlessingDrawerProps {
  open: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    nickname: string;
    avatarId: AvatarPresetId;
    text: string;
  }) => void;
}

export const BlessingDrawer: React.FC<BlessingDrawerProps> = ({
  open,
  submitting,
  onClose,
  onSubmit,
}) => {
  const [avatarId, setAvatarId] = useState<AvatarPresetId>('coconut');
  const [nickname, setNickname] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleRandomAvatar = () => {
    const others = AVATAR_PRESETS.filter((p) => p.id !== avatarId);
    const pick = others[Math.floor(Math.random() * others.length)] ?? AVATAR_PRESETS[0];
    setAvatarId(pick.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('先输入一句椰诞祝福，或者点下面热梗一键填入吧！');
      return;
    }
    setError('');
    onSubmit({
      nickname: nickname.trim(),
      avatarId,
      text: trimmed,
    });
    setText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xmas-blessing-drawer-title"
    >
      <div
        className="xmas-pop-in w-full max-w-[440px] max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border-t-[3px] sm:border-[3px] border-[#111111] bg-[#FAFAFA] text-[#111111]"
        style={{ boxShadow: '0 -4px 0 #111111' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-3 pb-3 border-b-2 border-[#111111] bg-white">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[#111111]/20 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="xmas-blessing-drawer-title"
                className="text-lg font-black tracking-tight"
              >
                发送椰诞祝福弹幕
              </h2>
              <p className="text-xs text-[#555555]">
                提交后立即以高亮胶囊弹幕飘过椰诞树
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭发送祝福窗口"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FAFAFA] hover:bg-[#CCFF00]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 pb-[max(20px,env(safe-area-inset-bottom))]"
        >
          {/* 头像选择 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-black text-[#111111]">
                选一个涂鸦头像
              </label>
              <button
                type="button"
                onClick={handleRandomAvatar}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] underline underline-offset-2 hover:text-[#FF2E3B]"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>随机换一个</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_PRESETS.map((preset) => {
                const active = avatarId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAvatarId(preset.id)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 py-2 px-1 transition-transform active:scale-95 ${
                      active
                        ? 'border-[#111111] bg-[#CCFF00]'
                        : 'border-[#111111]/20 bg-white hover:border-[#111111]'
                    }`}
                    style={active ? { boxShadow: '2px 2px 0 #111111' } : undefined}
                  >
                    <DoodleAvatar avatarId={preset.id} size={28} />
                    <span className="text-[11px] font-bold text-[#111111] whitespace-nowrap">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 昵称输入 */}
          <div>
            <label
              htmlFor="xmas-nickname-input"
              className="block text-xs font-black text-[#111111] mb-1.5"
            >
              你的群昵称（选填）
            </label>
            <input
              id="xmas-nickname-input"
              type="text"
              maxLength={14}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="不填将随机分配「匿名椰粉」"
              className="w-full min-h-[44px] rounded-xl border-2 border-[#111111] bg-white px-3.5 text-sm font-medium text-[#111111] placeholder:text-[#888888] focus:outline-none focus:bg-[#FFFDF0]"
            />
          </div>

          {/* 祝福文案 */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="xmas-blessing-input"
                className="text-xs font-black text-[#111111]"
              >
                椰诞祝福弹幕
              </label>
              <span className="font-mono text-[11px] text-[#666666] tabular-nums">
                {text.length}/36
              </span>
            </div>
            <textarea
              id="xmas-blessing-input"
              rows={2}
              maxLength={36}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              placeholder="写下给椰汁糕或群友的椰诞祝福..."
              className="w-full rounded-xl border-2 border-[#111111] bg-white p-3 text-sm font-medium text-[#111111] placeholder:text-[#888888] resize-none focus:outline-none focus:bg-[#FFFDF0]"
            />
            {error && (
              <p className="mt-1.5 text-xs font-bold text-[#FF2E3B]">{error}</p>
            )}
          </div>

          {/* 热梗快捷填入 */}
          <div>
            <p className="text-[11px] font-bold text-[#666666] mb-1.5">
              群友热梗一键填入：
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_BLESSING_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setText(preset);
                    setError('');
                  }}
                  className="min-h-[34px] rounded-xl border-[1.5px] border-[#111111] bg-white px-2.5 py-1 text-xs font-bold text-[#111111] hover:bg-[#FFF099] active:scale-95 transition-colors text-left"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* 发射按钮 */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-[#111111] bg-[#CCFF00] px-4 text-sm font-black text-[#111111] whitespace-nowrap transition-transform active:scale-[0.98] disabled:opacity-60"
            style={{ boxShadow: '4px 4px 0 #111111' }}
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? '正在装填弹幕...' : '发射弹幕上椰诞树！'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
