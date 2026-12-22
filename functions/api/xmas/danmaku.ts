import {
  assertDanmaku,
  assertSafeFingerprint,
  assertUapiContentAllowed,
  createPocketBaseRecord,
  findLatestDanmakuForDevice,
  handleError,
  HttpError,
  jsonResponse,
  readJsonBody,
  takeRateLimit,
  toDanmaku,
  type EdgeContext,
} from '../../_lib/xmas';

export async function onRequestPost({ request, env }: EdgeContext): Promise<Response> {
  try {
    const body = await readJsonBody(request);
    const deviceFingerprint = assertSafeFingerprint(body.deviceFingerprint);
    const { nickname, avatarId, text } = assertDanmaku(
      body.nickname,
      body.avatarId,
      body.text
    );

    if (!takeRateLimit(`danmaku:${deviceFingerprint}`, 1, 10_000)) {
      throw new HttpError(429, '祝福发送过于频繁，请 10 秒后再试');
    }
    const latest = await findLatestDanmakuForDevice(env, deviceFingerprint);
    if (latest && Date.now() - Date.parse(latest.created) < 10_000) {
      throw new HttpError(429, '祝福发送过于频繁，请 10 秒后再试');
    }
    await assertUapiContentAllowed(env, `${nickname}\n${text}`);

    const created = await createPocketBaseRecord(
      env,
      'xmas_danmaku',
      { nickname, avatarId, text, deviceFingerprint }
    );
    return jsonResponse(toDanmaku(created));
  } catch (error) {
    return handleError(error);
  }
}
