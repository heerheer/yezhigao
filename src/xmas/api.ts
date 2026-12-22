import { SEED_DANMAKU, XMAS_CANDIDATE_ALBUMS } from './data';
import type {
  AvatarPresetId,
  PostDanmakuPayload,
  PostDanmakuResponse,
  SubmitVotePayload,
  SubmitVoteResponse,
  XmasAlbumRanked,
  XmasApiConfig,
  XmasDanmaku,
  XmasEventState,
} from './types';

/**
 * 后端接口开关配置
 */
export const XMAS_API_CONFIG: XmasApiConfig = {
  useMock: false,
  baseUrl: '/api/xmas',
};

const STORAGE_STATE_KEY = 'yzg_xmas_2026_mock_state_v1';
const STORAGE_VOTER_KEY = 'yzg_xmas_2026_voter_record_v1';
const STORAGE_FP_KEY = 'yzg_xmas_2026_device_fp_v1';

interface PersistedMockData {
  votesByAlbum: Record<string, number>;
  danmaku: XmasDanmaku[];
}

interface PersistedVoterRecord {
  deviceFingerprint: string;
  votedAlbumId: string | null;
  lastBlessing: XmasDanmaku | null;
  votedAt?: number;
}

function simpleHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36).padStart(7, '0');
}

/**
 * 轻量免登录设备指纹（屏幕特征 + 时区 + 语言 + 持久化随机盐值）
 */
export function getDeviceFingerprint(): string {
  try {
    const existing = localStorage.getItem(STORAGE_FP_KEY);
    if (existing && existing.length >= 8) {
      return existing;
    }
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    const scr = typeof screen !== 'undefined' ? screen : null;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'tz';
    const raw = [
      nav?.language || 'zh',
      nav?.platform || 'web',
      scr ? `${scr.width}x${scr.height}x${scr.colorDepth}` : '0x0',
      tz,
      Math.random().toString(36).slice(2, 10),
    ].join('|');
    const fp = `yzg_${simpleHash(raw)}_${Date.now().toString(36).slice(-4)}`;
    localStorage.setItem(STORAGE_FP_KEY, fp);
    return fp;
  } catch {
    return `yzg_mem_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function loadVoterRecord(): PersistedVoterRecord {
  const fp = getDeviceFingerprint();
  try {
    const raw = localStorage.getItem(STORAGE_VOTER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedVoterRecord>;
      return {
        deviceFingerprint: parsed.deviceFingerprint || fp,
        votedAlbumId: typeof parsed.votedAlbumId === 'string' ? parsed.votedAlbumId : null,
        lastBlessing: parsed.lastBlessing || null,
        votedAt: parsed.votedAt,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    deviceFingerprint: fp,
    votedAlbumId: null,
    lastBlessing: null,
  };
}

function saveVoterRecord(record: PersistedVoterRecord): void {
  try {
    localStorage.setItem(STORAGE_VOTER_KEY, JSON.stringify(record));
  } catch {
    // ignore quota errors
  }
}

function loadMockData(): PersistedMockData {
  const defaultVotes: Record<string, number> = {};
  for (const album of XMAS_CANDIDATE_ALBUMS) {
    defaultVotes[album.id] = album.initialVotes;
  }
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedMockData>;
      const mergedVotes: Record<string, number> = { ...defaultVotes };
      if (parsed.votesByAlbum && typeof parsed.votesByAlbum === 'object') {
        for (const album of XMAS_CANDIDATE_ALBUMS) {
          const v = parsed.votesByAlbum[album.id];
          if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
            mergedVotes[album.id] = v;
          }
        }
      }
      const danmaku =
        Array.isArray(parsed.danmaku) && parsed.danmaku.length > 0
          ? parsed.danmaku
          : SEED_DANMAKU;
      return { votesByAlbum: mergedVotes, danmaku };
    }
  } catch {
    // ignore storage errors
  }
  return {
    votesByAlbum: defaultVotes,
    danmaku: SEED_DANMAKU,
  };
}

function saveMockData(data: PersistedMockData): void {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function buildRankedState(
  votesByAlbum: Record<string, number>,
  danmaku: XmasDanmaku[],
  voter: PersistedVoterRecord
): XmasEventState {
  const ranked: XmasAlbumRanked[] = XMAS_CANDIDATE_ALBUMS.map((album) => ({
    ...album,
    votes: votesByAlbum[album.id] ?? album.initialVotes,
    rank: 0,
  }))
    .sort((a, b) => {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return b.initialVotes - a.initialVotes;
    })
    .map((album, idx) => ({
      ...album,
      rank: idx + 1,
    }));

  const totalVotes = ranked.reduce((sum, a) => sum + a.votes, 0);

  return {
    albums: ranked,
    danmaku,
    totalVotes,
    myVoteAlbumId: voter.votedAlbumId,
    myLastBlessing: voter.lastBlessing,
    deviceFingerprint: voter.deviceFingerprint,
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/**
 * 椰诞活动统一数据服务层（Mock + 标准 REST 接口预留）
 */
export const XmasApiService = {
  async getState(): Promise<XmasEventState> {
    const voter = loadVoterRecord();

    if (!XMAS_API_CONFIG.useMock) {
      const res = await fetch(
        `${XMAS_API_CONFIG.baseUrl}/state?fp=${encodeURIComponent(voter.deviceFingerprint)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) {
        throw new Error(`获取活动状态失败 (${res.status})`);
      }
      const data = (await res.json()) as {
        albums: Array<{ id: string; votes: number }>;
        danmaku: XmasDanmaku[];
        myVoteAlbumId?: string | null;
      };
      const votesMap: Record<string, number> = {};
      for (const item of data.albums || []) {
        votesMap[item.id] = item.votes;
      }
      if (data.myVoteAlbumId !== undefined) {
        voter.votedAlbumId = data.myVoteAlbumId;
        saveVoterRecord(voter);
      }
      return buildRankedState(votesMap, data.danmaku || SEED_DANMAKU, voter);
    }

    await delay(120);
    const mock = loadMockData();
    return buildRankedState(mock.votesByAlbum, mock.danmaku, voter);
  },

  async submitVote(payload: SubmitVotePayload): Promise<SubmitVoteResponse> {
    const voter = loadVoterRecord();

    if (!XMAS_API_CONFIG.useMock) {
      const res = await fetch(`${XMAS_API_CONFIG.baseUrl}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 409) {
        const latest = await this.getState();
        return {
          ok: false,
          code: 'ALREADY_VOTED',
          message: '这台设备已经投过椰诞唯一一票啦！',
          state: latest,
        };
      }
      if (!res.ok) {
        const latest = await this.getState();
        return {
          ok: false,
          code: 'NETWORK_ERROR',
          message: `投票请求失败 (${res.status})`,
          state: latest,
        };
      }
      voter.votedAlbumId = payload.albumId;
      voter.votedAt = Date.now();
      saveVoterRecord(voter);
      const voteResult = (await res.json()) as {
        previousRank?: number;
        newRank?: number;
      };
      const latest = await this.getState();
      return {
        ok: true,
        state: latest,
        previousRank: voteResult.previousRank,
        newRank: voteResult.newRank,
      };
    }

    await delay(180);
    const mock = loadMockData();
    const beforeState = buildRankedState(mock.votesByAlbum, mock.danmaku, voter);

    if (voter.votedAlbumId) {
      return {
        ok: false,
        code: 'ALREADY_VOTED',
        message: '每台设备仅限投 1 票，你已经投过啦！',
        state: beforeState,
      };
    }

    const target = XMAS_CANDIDATE_ALBUMS.find((a) => a.id === payload.albumId);
    if (!target) {
      return {
        ok: false,
        code: 'INVALID_ALBUM',
        message: '未找到该候选专辑',
        state: beforeState,
      };
    }

    const previousRank =
      beforeState.albums.find((a) => a.id === payload.albumId)?.rank ?? 16;

    mock.votesByAlbum[payload.albumId] = (mock.votesByAlbum[payload.albumId] ?? target.initialVotes) + 1;
    saveMockData(mock);

    voter.votedAlbumId = payload.albumId;
    voter.votedAt = Date.now();
    saveVoterRecord(voter);

    const afterState = buildRankedState(mock.votesByAlbum, mock.danmaku, voter);
    const newRank =
      afterState.albums.find((a) => a.id === payload.albumId)?.rank ?? previousRank;

    return {
      ok: true,
      state: afterState,
      previousRank,
      newRank,
    };
  },

  async postDanmaku(payload: PostDanmakuPayload): Promise<PostDanmakuResponse> {
    const voter = loadVoterRecord();
    const cleanedText = payload.text.trim().slice(0, 36);
    const cleanedNick =
      payload.nickname.trim().slice(0, 14) ||
      `匿名椰粉#${Math.floor(1000 + Math.random() * 9000)}`;

    if (!cleanedText) {
      const latest = await this.getState();
      return { ok: false, message: '先写一句椰诞祝福吧！', state: latest };
    }

    if (!XMAS_API_CONFIG.useMock) {
      const res = await fetch(`${XMAS_API_CONFIG.baseUrl}/danmaku`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...payload,
          nickname: cleanedNick,
          text: cleanedText,
        }),
      });
      if (!res.ok) {
        const latest = await this.getState();
        return { ok: false, message: `发送失败 (${res.status})`, state: latest };
      }
      const created = (await res.json()) as XmasDanmaku;
      const marked: XmasDanmaku = { ...created, isMine: true };
      voter.lastBlessing = marked;
      saveVoterRecord(voter);
      const latest = await this.getState();
      return { ok: true, danmaku: marked, state: latest };
    }

    await delay(140);
    const mock = loadMockData();
    const newItem: XmasDanmaku = {
      id: `dm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      nickname: cleanedNick,
      avatarId: payload.avatarId as AvatarPresetId,
      text: cleanedText,
      createdAt: Date.now(),
      isMine: true,
    };

    mock.danmaku = [newItem, ...mock.danmaku].slice(0, 60);
    saveMockData(mock);

    voter.lastBlessing = newItem;
    saveVoterRecord(voter);

    const state = buildRankedState(mock.votesByAlbum, mock.danmaku, voter);
    return {
      ok: true,
      danmaku: newItem,
      state,
    };
  },

  /** 仅用于本地 Mock 模式测试重投，不影响真实后端 */
  resetLocalMockVote(): XmasEventState {
    const voter = loadVoterRecord();
    voter.votedAlbumId = null;
    saveVoterRecord(voter);
    const mock = loadMockData();
    return buildRankedState(mock.votesByAlbum, mock.danmaku, voter);
  },
};
