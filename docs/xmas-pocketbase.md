# 2026 椰诞投票与祝福弹幕：PocketBase 配置与联调

EdgeOne Functions 提供同域 `/api/xmas/*` 接口，服务端通过 PocketBase 原生 REST API 访问外部 PocketBase。EdgeOne 环境变量须配置 `PB_URL`（不带末尾斜杠）、`PB_ADMIN_TOKEN` 和 UAPI 提供的 `UAPI_KEY`。PocketBase 请求使用 `Authorization` 请求头；弹幕提交会由服务端调用 UAPI `POST https://uapis.cn/api/v1/text/profanitycheck`，使用 `Authorization: Bearer <UAPI_KEY>` 对昵称与正文进行检测。管理员 Token 和 UAPI Key 只能保存在 EdgeOne 环境变量中，不得放入浏览器代码；审核服务不可用或返回未知结果时，弹幕会拒绝入库。

## PocketBase 后台手动建表

在 PocketBase 后台创建以下两个 collection。公开 API Rules（List、View、Create、Update、Delete）均留空锁定；Edge Function 使用管理员 Token 访问。

| Collection | 字段 | 类型与约束 |
| --- | --- | --- |
| `xmas_votes` | `albumId` | Text，必填 |
|  | `deviceFingerprint` | Text，必填；添加唯一索引 `UNIQUE (deviceFingerprint)` |
|  | `ip` | Text，可选 |
| `xmas_danmaku` | `nickname` | Text，必填，最大长度 14 |
|  | `avatarId` | Text，必填 |
|  | `text` | Text，必填，最大长度 36 |
|  | `deviceFingerprint` | Text，必填 |
|  | `created` | 使用 PocketBase 默认 autodate 字段（创建时自动设置） |

`avatarId` 的允许值为 `coconut`、`vinyl`、`reindeer`、`pony`、`knight`、`cat`、`shaxian`、`fridge`。专辑 ID 白名单直接从 `src/xmas/data.ts` 的 `XMAS_CANDIDATE_ALBUMS` 读取。

## 联调 curl

以下命令使用 `jq`。请先设置同域站点地址和一个从未投过票的测试指纹：

```sh
BASE_URL='https://your-site.example'
FP="yzg_curl_$(date +%s)"
```

### 状态、缓存头与零票

空白测试 collection 应返回完整 16 张专辑且每张票数为显式 `0`：

```sh
curl -sS -D /tmp/xmas-state.headers \
  "$BASE_URL/api/xmas/state?fp=$FP" -o /tmp/xmas-state.json
grep -i '^cache-control: no-store' /tmp/xmas-state.headers
jq -e '.albums | length == 16 and all(.[]; .votes == 0)' /tmp/xmas-state.json
```

已有投票数据时，改用一张当前 `votes == 0` 的专辑检查 `jq -e '.albums[] | select(.id == "YZG-...") | .votes == 0'`。

### 投票成功、重复投票、非法专辑

```sh
curl -i -X POST "$BASE_URL/api/xmas/vote" \
  -H 'Content-Type: application/json' \
  -d "{\"albumId\":\"YZG-033\",\"deviceFingerprint\":\"$FP\"}"

# 同一指纹再次提交应为 409
curl -i -X POST "$BASE_URL/api/xmas/vote" \
  -H 'Content-Type: application/json' \
  -d "{\"albumId\":\"YZG-026\",\"deviceFingerprint\":\"$FP\"}"

# 非候选 ID 应为 400
curl -i -X POST "$BASE_URL/api/xmas/vote" \
  -H 'Content-Type: application/json' \
  -d "{\"albumId\":\"INVALID\",\"deviceFingerprint\":\"${FP}_bad\"}"
```

第一次有效投票响应为 `200`，并包含 `previousRank` 和 `newRank`。

### 弹幕成功与单设备 10 秒限流

用新的测试指纹连续发送两次；第一次为 `200`，第二次为 `429`：

```sh
DM_FP="${FP}_dm"
curl -i -X POST "$BASE_URL/api/xmas/danmaku" \
  -H 'Content-Type: application/json' \
  -d "{\"nickname\":\"匿名椰粉\",\"avatarId\":\"coconut\",\"text\":\"椰诞快乐！\",\"deviceFingerprint\":\"$DM_FP\"}"
curl -i -X POST "$BASE_URL/api/xmas/danmaku" \
  -H 'Content-Type: application/json' \
  -d "{\"nickname\":\"匿名椰粉\",\"avatarId\":\"coconut\",\"text\":\"再送一句祝福\",\"deviceFingerprint\":\"$DM_FP\"}"
```

投票 IP 限流为每分钟 5 次。限流计数器使用 Edge Function 实例内存；无 KV 时无法跨边缘实例或实例重启共享状态，属于尽力而为保护，不能替代 PocketBase 唯一索引及后端约束。
