export interface XmasAlbumBase {
  id: string;
  title: string;
  shortTitle: string;
  artist: string;
  coverImage: string;
  status: string;
  sweetness: string;
  leadTrack: string;
  initialVotes: number;
}

export interface XmasAlbumRanked extends XmasAlbumBase {
  votes: number;
  rank: number;
}

export type AvatarPresetId =
  | 'coconut'
  | 'vinyl'
  | 'reindeer'
  | 'pony'
  | 'knight'
  | 'cat'
  | 'shaxian'
  | 'fridge';

export interface AvatarPreset {
  id: AvatarPresetId;
  label: string;
  bgColor: string;
  accentColor: string;
}

export interface XmasDanmaku {
  id: string;
  nickname: string;
  avatarId: AvatarPresetId;
  text: string;
  createdAt: number;
  isMine?: boolean;
}

export interface XmasEventState {
  albums: XmasAlbumRanked[];
  danmaku: XmasDanmaku[];
  totalVotes: number;
  myVoteAlbumId: string | null;
  myLastBlessing: XmasDanmaku | null;
  deviceFingerprint: string;
}

export interface SubmitVotePayload {
  albumId: string;
  deviceFingerprint: string;
}

export interface SubmitVoteResponse {
  ok: boolean;
  code?: 'ALREADY_VOTED' | 'INVALID_ALBUM' | 'NETWORK_ERROR';
  message?: string;
  state: XmasEventState;
  previousRank?: number;
  newRank?: number;
}

export interface PostDanmakuPayload {
  nickname: string;
  avatarId: AvatarPresetId;
  text: string;
  deviceFingerprint: string;
}

export interface PostDanmakuResponse {
  ok: boolean;
  message?: string;
  danmaku?: XmasDanmaku;
  state: XmasEventState;
}

export type PosterTemplate = 'tree' | 'card';

export interface XmasApiConfig {
  /**
   * 设为 false 即可切换到真实后端 REST API：
   * - GET  {baseUrl}/state?fp={deviceFingerprint}
   * - POST {baseUrl}/vote     body: { albumId, deviceFingerprint }
   * - POST {baseUrl}/danmaku  body: { nickname, avatarId, text, deviceFingerprint }
   */
  useMock: boolean;
  baseUrl: string;
}
