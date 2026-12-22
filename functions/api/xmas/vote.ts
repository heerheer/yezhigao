import {
  assertAlbumId,
  assertSafeFingerprint,
  countAlbumVotes,
  createPocketBaseRecord,
  findVote,
  getClientIp,
  handleError,
  HttpError,
  jsonResponse,
  rankAlbums,
  readJsonBody,
  takeRateLimit,
  type EdgeContext,
} from '../../_lib/xmas';

export async function onRequestPost({ request, env }: EdgeContext): Promise<Response> {
  try {
    const body = await readJsonBody(request);
    const albumId = assertAlbumId(body.albumId);
    const deviceFingerprint = assertSafeFingerprint(body.deviceFingerprint);
    const ip = getClientIp(request);

    if (!takeRateLimit(`vote:${ip}`, 5, 60_000)) {
      throw new HttpError(429, '投票过于频繁，请稍后再试');
    }
    if (await findVote(env, deviceFingerprint)) {
      throw new HttpError(409, '这台设备已经投过票');
    }

    const votes = await countAlbumVotes(env);
    const previousRank = rankAlbums(votes)[albumId];

    await createPocketBaseRecord(env, 'xmas_votes', {
      albumId,
      deviceFingerprint,
      ip,
    });

    const newVotes = { ...votes, [albumId]: (votes[albumId] ?? 0) + 1 };
    const newRank = rankAlbums(newVotes)[albumId];
    return jsonResponse({ ok: true, previousRank, newRank });
  } catch (error) {
    return handleError(error);
  }
}
