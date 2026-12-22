import { XMAS_CANDIDATE_ALBUMS } from '../../src/xmas/data';

export const XMAS_ALBUM_IDS = XMAS_CANDIDATE_ALBUMS.map((album) => album.id);

export const XMAS_AVATAR_IDS = [
  'coconut',
  'vinyl',
  'reindeer',
  'pony',
  'knight',
  'cat',
  'shaxian',
  'fridge',
] as const;

const SENSITIVE_WORDS = ['傻逼', '去死', 'fuck', 'shit'];
const RATE_LIMITS = new Map<string, number[]>();

interface EdgeEnvironment {
  PB_URL?: string;
  PB_ADMIN_TOKEN?: string;
  UAPI_KEY?: string;
}

export interface EdgeContext {
  request: Request;
  env: EdgeEnvironment;
}

interface PocketBaseRecord {
  id: string;
  created: string;
  nickname?: string;
  avatarId?: string;
  text?: string;
  albumId?: string;
  deviceFingerprint?: string;
}

interface PocketBaseList<T> {
  items: T[];
  totalItems: number;
}

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export function jsonResponse(
  body: unknown,
  status = 200,
  headers: HeadersInit = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

export function handleError(error: unknown, headers: HeadersInit = {}): Response {
  if (error instanceof HttpError) {
    return jsonResponse({ error: error.message }, error.status, headers);
  }
  console.error('Xmas Edge Function failed:', error);
  const message = error instanceof Error ? error.message : String(error);
  const stackLines =
    error instanceof Error && error.stack
      ? error.stack
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 6)
      : [];
  const location = stackLines.find((line) => line.startsWith('at ')) ?? null;
  const upstreamStatus =
    error instanceof Error && 'status' in error && typeof (error as { status?: unknown }).status === 'number'
      ? (error as { status: number }).status
      : undefined;

  return jsonResponse(
    {
      error: '活动服务暂时不可用',
      detail: message,
      ...(upstreamStatus !== undefined ? { upstreamStatus } : {}),
      location,
      stack: stackLines,
    },
    502,
    headers
  );
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new HttpError(400, '请求体必须是 JSON 对象');
    }
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, '请求体不是有效 JSON');
  }
}

export function requireString(
  value: unknown,
  name: string,
  maxLength = 128
): string {
  if (
    typeof value !== 'string' ||
    !value.trim() ||
    value.trim().length > maxLength
  ) {
    throw new HttpError(400, `参数 ${name} 缺失或格式无效`);
  }
  return value.trim();
}

export function assertSafeFingerprint(value: unknown): string {
  const fingerprint = requireString(value, 'deviceFingerprint');
  if (!/^[A-Za-z0-9_-]{8,128}$/.test(fingerprint)) {
    throw new HttpError(400, 'deviceFingerprint 格式无效');
  }
  return fingerprint;
}

export function assertAlbumId(value: unknown): string {
  const albumId = requireString(value, 'albumId', 32);
  if (!XMAS_ALBUM_IDS.includes(albumId)) {
    throw new HttpError(400, 'albumId 不在候选专辑白名单内');
  }
  return albumId;
}

export function assertDanmaku(
  nicknameValue: unknown,
  avatarValue: unknown,
  textValue: unknown
): { nickname: string; avatarId: (typeof XMAS_AVATAR_IDS)[number]; text: string } {
  const nickname = requireString(nicknameValue, 'nickname').trim();
  const text = requireString(textValue, 'text').trim();
  if (nickname.length > 14 || text.length > 36) {
    throw new HttpError(400, '昵称最多 14 个字符，祝福最多 36 个字符');
  }
  if (
    typeof avatarValue !== 'string' ||
    !XMAS_AVATAR_IDS.includes(avatarValue as (typeof XMAS_AVATAR_IDS)[number])
  ) {
    throw new HttpError(400, 'avatarId 无效');
  }
  const normalizedText = `${nickname} ${text}`.toLowerCase();
  if (SENSITIVE_WORDS.some((word) => normalizedText.includes(word.toLowerCase()))) {
    throw new HttpError(400, '内容包含不适宜的词语');
  }
  return {
    nickname,
    avatarId: avatarValue as (typeof XMAS_AVATAR_IDS)[number],
    text,
  };
}

export async function assertUapiContentAllowed(
  env: EdgeEnvironment,
  text: string
): Promise<void> {
  const apiKey = env.UAPI_KEY?.trim();
  if (!apiKey) {
    throw new HttpError(503, '内容审核服务暂未配置，请稍后重试');
  }

  let response: Response;
  try {
    response = await fetch('https://uapis.cn/api/v1/text/profanitycheck', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ text }),
    });
  } catch (error) {
    console.error('UAPI content moderation request failed:', error);
    throw new HttpError(503, '内容审核服务暂时不可用，请稍后重试');
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch (error) {
    console.error('UAPI returned invalid moderation JSON:', error);
    throw new HttpError(503, '内容审核服务暂时不可用，请稍后重试');
  }
  if (!response.ok) {
    console.error(`UAPI content moderation returned HTTP ${response.status}`);
    throw new HttpError(503, '内容审核服务暂时不可用，请稍后重试');
  }

  if (!result || typeof result !== 'object') {
    throw new HttpError(503, '内容审核服务返回了无效结果');
  }
  const moderation = result as {
    status?: unknown;
    forbidden_words?: unknown;
  };
  if (
    moderation.status === 'forbidden' ||
    (Array.isArray(moderation.forbidden_words) && moderation.forbidden_words.length > 0)
  ) {
    throw new HttpError(400, '祝福内容未通过敏感词检测，请修改后重试');
  }

  const acceptedStatuses = ['allowed', 'clean', 'normal', 'ok', 'pass', 'passed', 'safe', 'success'];
  if (
    typeof moderation.status !== 'string' ||
    !acceptedStatuses.includes(moderation.status.toLowerCase()) ||
    (moderation.forbidden_words !== undefined &&
      !Array.isArray(moderation.forbidden_words))
  ) {
    console.error('UAPI returned an unrecognized moderation result');
    throw new HttpError(503, '内容审核服务返回了无效结果');
  }
}

export function takeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now()
): boolean {
  const timestamps = (RATE_LIMITS.get(key) ?? []).filter(
    (timestamp) => now - timestamp < windowMs
  );
  if (timestamps.length >= limit) {
    RATE_LIMITS.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  RATE_LIMITS.set(key, timestamps);

  if (RATE_LIMITS.size > 2000) {
    for (const [rateKey, values] of RATE_LIMITS) {
      if (values.every((timestamp) => now - timestamp >= windowMs)) {
        RATE_LIMITS.delete(rateKey);
      }
    }
  }
  return true;
}

export function getClientIp(request: Request): string {
  const ip =
    request.headers.get('eo-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return ip || 'unknown';
}

function getPocketBaseConfig(env: EdgeEnvironment): { url: string; token: string } {
  const url = env.PB_URL?.trim().replace(/\/+$/, '');
  const token = env.PB_ADMIN_TOKEN?.trim();
  if (!url || !token) {
    throw new HttpError(500, 'PocketBase 环境变量未配置');
  }
  return { url, token };
}

export function escapePocketBaseFilter(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export async function pocketBaseRequest<T>(
  env: EdgeEnvironment,
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const { url, token } = getPocketBaseConfig(env);
  const response = await fetch(`${url}${path}`, {
    ...init,
    headers: {
      Authorization: token,
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  const responseBody: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = `PocketBase 请求失败 (${response.status})`;
    const error = new Error(message) as Error & {
      status?: number;
      responseBody?: unknown;
    };
    error.status = response.status;
    error.responseBody = responseBody;
    throw error;
  }
  return responseBody as T;
}

function recordsUrl(
  collection: string,
  filter: string,
  options: Record<string, string> = {}
): string {
  const params = Object.entries({ filter, ...options })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  return `/api/collections/${collection}/records?${params}`;
}

export async function findVote(
  env: EdgeEnvironment,
  fingerprint: string
): Promise<PocketBaseRecord | null> {
  const result = await pocketBaseRequest<PocketBaseList<PocketBaseRecord>>(
    env,
    recordsUrl('xmas_votes', `deviceFingerprint = "${escapePocketBaseFilter(fingerprint)}"`, {
      perPage: '1',
    })
  );
  return result.items[0] ?? null;
}

export async function countAlbumVotes(env: EdgeEnvironment): Promise<Record<string, number>> {
  const counts: Record<string, number> = Object.fromEntries(
    XMAS_ALBUM_IDS.map((albumId) => [albumId, 0])
  );
  const perPage = 500;
  let page = 1;

  while (true) {
    const query = new URLSearchParams({
      page: String(page),
      perPage: String(perPage),
      fields: 'albumId',
      skipTotal: '1',
    });
    const result = await pocketBaseRequest<PocketBaseList<Pick<PocketBaseRecord, 'albumId'>>>(
      env,
      `/api/collections/xmas_votes/records?${query}`
    );
    for (const item of result.items) {
      if (item.albumId && Object.prototype.hasOwnProperty.call(counts, item.albumId)) {
        counts[item.albumId] += 1;
      }
    }
    if (result.items.length < perPage) {
      break;
    }
    page += 1;
  }

  return counts;
}

export async function findLatestDanmakuForDevice(
  env: EdgeEnvironment,
  fingerprint: string
): Promise<PocketBaseRecord | null> {
  const result = await pocketBaseRequest<PocketBaseList<PocketBaseRecord>>(
    env,
    recordsUrl(
      'xmas_danmaku',
      `deviceFingerprint = "${escapePocketBaseFilter(fingerprint)}"`,
      { sort: '-created', perPage: '1' }
    )
  );
  return result.items[0] ?? null;
}

export async function listRecentDanmaku(env: EdgeEnvironment): Promise<PocketBaseRecord[]> {
  const query = new URLSearchParams({ sort: '-created', perPage: '50' });
  const result = await pocketBaseRequest<PocketBaseList<PocketBaseRecord>>(
    env,
    `/api/collections/xmas_danmaku/records?${query}`
  );
  return result.items;
}

export async function createPocketBaseRecord<T extends PocketBaseRecord>(
  env: EdgeEnvironment,
  collection: string,
  record: Record<string, unknown>
): Promise<T> {
  try {
    return await pocketBaseRequest<T>(env, `/api/collections/${collection}/records`, {
      method: 'POST',
      body: JSON.stringify(record),
    });
  } catch (error) {
    if (isUniqueFingerprintConflict(error)) {
      throw new HttpError(409, '这台设备已经投过票');
    }
    throw error;
  }
}

function isUniqueFingerprintConflict(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const details = error as Error & { responseBody?: unknown };
  if (!details.responseBody || typeof details.responseBody !== 'object') return false;
  const data = (details.responseBody as { data?: unknown }).data;
  if (!data || typeof data !== 'object') return false;
  const fingerprint = (data as Record<string, { code?: string }>).deviceFingerprint;
  return fingerprint?.code === 'validation_not_unique';
}

export function toDanmaku(record: PocketBaseRecord) {
  return {
    id: record.id,
    nickname: record.nickname ?? '',
    avatarId: record.avatarId ?? 'coconut',
    text: record.text ?? '',
    createdAt: Date.parse(record.created),
  };
}

export function rankAlbums(votes: Record<string, number>): Record<string, number> {
  return Object.fromEntries(
    [...XMAS_CANDIDATE_ALBUMS]
      .sort((left, right) => {
        const voteDifference = (votes[right.id] ?? 0) - (votes[left.id] ?? 0);
        return voteDifference || right.initialVotes - left.initialVotes;
      })
      .map((album, index) => [album.id, index + 1])
  );
}

export { XMAS_CANDIDATE_ALBUMS };
