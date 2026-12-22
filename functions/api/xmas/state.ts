import {
  countAlbumVotes,
  findVote,
  handleError,
  jsonResponse,
  listRecentDanmaku,
  assertSafeFingerprint,
  toDanmaku,
  type EdgeContext,
} from '../../_lib/xmas';

export async function onRequestGet({ request, env }: EdgeContext): Promise<Response> {
  try {
    const url = new URL(request.url);
    const fingerprint = url.searchParams.get('fp');
    const safeFingerprint = fingerprint === null ? null : assertSafeFingerprint(fingerprint);

    const [votes, danmaku, vote] = await Promise.all([
      countAlbumVotes(env),
      listRecentDanmaku(env),
      safeFingerprint
        ? findVote(env, safeFingerprint)
        : Promise.resolve(null),
    ]);

    return jsonResponse(
      {
        albums: Object.entries(votes).map(([id, count]) => ({ id, votes: count })),
        danmaku: danmaku.map(toDanmaku),
        myVoteAlbumId: vote?.albumId ?? null,
      },
      200,
      { 'Cache-Control': 'no-store' }
    );
  } catch (error) {
    return handleError(error, { 'Cache-Control': 'no-store' });
  }
}
