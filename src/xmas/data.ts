import type { AvatarPreset, XmasAlbumBase, XmasDanmaku } from './types';

export const XMAS_SHARE_URL = 'https://ye.realme.top/xmas';
export const POIZON_DARKSOULS_IMAGE =
  '/src/assets/images/poizon_darksouls_giftbox_1797930645458.jpg';

/**
 * 16 张精选自 ye.realme.top 真实发行目录的恶搞候选专辑
 * 《三万孤单》初始登顶椰诞树尖（#1），其余 15 张票数贴近以便投票即时改写 Top 10 排位
 */
export const XMAS_CANDIDATE_ALBUMS: XmasAlbumBase[] = [
  {
    id: 'YZG-033',
    title: '三万孤单 (Thirty Thousand Coconut Lonely)',
    shortTitle: '三万孤单',
    artist: 'Nayina Ye / 那艺娜·叶',
    coverImage: '/assets/aistudio/yzg-033-sanwan-gudan.png',
    status: '树顶卫冕',
    sweetness: '三万天孤单全糖',
    leadTrack: '01. 三万孤单（人生不过三万天版）',
    initialVotes: 328,
  },
  {
    id: 'YZG-026',
    title: 'Merry Christmas (牛马椰诞：正在解冻中)',
    shortTitle: '牛马椰诞',
    artist: 'Mariah Ye / 玛丽亚·叶',
    coverImage: '/assets/aistudio/db6d3bf6f9f87f9a41b8e39393e6f0c0_2c85b7eb.png',
    status: '正在解冻',
    sweetness: '红丝绒肉桂全糖',
    leadTrack: '01. All I Want for Christmas Is 椰汁糕',
    initialVotes: 294,
  },
  {
    id: 'YZG-010',
    title: 'XMAS AT TRUELOVE (真爱餐吧椰诞夜)',
    shortTitle: '真爱餐吧椰诞夜',
    artist: 'YEZHIGAO ALL-STARS (全员叶志豪)',
    coverImage: '/assets/aistudio/mmexport1796698082473_1a0f7f00.jpg',
    status: '椰诞限定',
    sweetness: '全员半糖',
    leadTrack: '01. 我和我自己和我的四个分身',
    initialVotes: 268,
  },
  {
    id: 'YZG-001',
    title: '最娇艳的玫瑰 · 叶志豪',
    shortTitle: '最娇艳的玫瑰',
    artist: '叶志豪 / YE ZHIHAO',
    coverImage: '/assets/aistudio/mmexport1796698777376_3ec35cca.jpg',
    status: '镇店之宝',
    sweetness: '全糖加双份椰果',
    leadTrack: '01. 晨光里的橙色百褶裙',
    initialVotes: 245,
  },
  {
    id: 'YZG-022',
    title: '你没事吧：溜溜椰',
    shortTitle: '溜溜椰',
    artist: '叶志豪 feat. 青梅竹马冷藏室',
    coverImage: '/assets/aistudio/Weixin_Image_20261208153719_56043_23_6cddd0f4.png',
    status: '魔性洗脑',
    sweetness: '酸甜青梅爆浆',
    leadTrack: '01. 你没事吧（群聊循环 100 遍）',
    initialVotes: 221,
  },
  {
    id: 'YZG-034',
    title: '你王菲所以我王菲 (Coconut Faye)',
    shortTitle: '你王菲所以我王菲',
    artist: 'Faye Ye / 王菲·叶',
    coverImage: '/assets/aistudio/yzg-034-most-favourite-faye.jpg',
    status: '菲同小可',
    sweetness: '粉红冷藏三分糖',
    leadTrack: '01. 你椰汁糕所以我椰汁糕',
    initialVotes: 198,
  },
  {
    id: 'YZG-023',
    title: 'APT. (啊帕次：椰汁糕公寓)',
    shortTitle: '椰汁糕公寓 APT.',
    artist: 'ROSÉ YE & Bruno Mars',
    coverImage: '/assets/aistudio/Weixin_Image_20261208153213_56001_23_87b77c04.png',
    status: '全球热单',
    sweetness: '桃红气泡七分糖',
    leadTrack: '01. 阿帕次阿帕次（椰汁糕公寓版）',
    initialVotes: 184,
  },
  {
    id: 'YZG-021',
    title: '椰种物质 (THE SUBSTANCE)',
    shortTitle: '椰种物质',
    artist: 'Demi Ye & Margaret Hao',
    coverImage: '/assets/aistudio/Weixin_Image_20261208153431_56019_23_a75316eb.png',
    status: '分裂警告',
    sweetness: '荧光绿激活剂原浆',
    leadTrack: '01. 激活剂 503 号（冰箱注射版）',
    initialVotes: 162,
  },
  {
    id: 'YZG-015',
    title: 'The Rise and Fall of a Fridge Princess',
    shortTitle: '冷藏室公主兴衰史',
    artist: 'Chappell Ye / 教堂椰',
    coverImage: '/assets/aistudio/Weixin_Image_20261208115911_0cafd14b.png',
    status: '选美皇后',
    sweetness: '八分糖加奶盖',
    leadTrack: '01. HOT TO GO! (微波炉热一热)',
    initialVotes: 149,
  },
  {
    id: 'YZG-002',
    title: 'Speak Now (椰汁糕重录版)',
    shortTitle: 'Speak Now 重录',
    artist: 'Taylor Ye / 泰勒·叶',
    coverImage: '/assets/aistudio/mmexport1796697065925_5709aa34.jpg',
    status: '重录版',
    sweetness: '七分糖去冰',
    leadTrack: '01. 现在就说（群里别潜水）',
    initialVotes: 138,
  },
  {
    id: 'YZG-035',
    title: '연애의 조건 (四个叶志豪的恋爱条件)',
    shortTitle: '四个叶志豪恋爱条件',
    artist: 'BESTie Ye / 贝斯蒂·叶',
    coverImage: '/assets/aistudio/yzg-035-love-options.jpg',
    status: '四人同脸',
    sweetness: '粉红千鸟格全糖',
    leadTrack: '01. 恋爱条件第一条是椰汁糕',
    initialVotes: 137,
  },
  {
    id: 'YZG-005',
    title: 'DANGEROUS COCONUT (危险椰奶)',
    shortTitle: '危险椰奶',
    artist: 'Ariana Hao / 爱莉安娜·豪',
    coverImage: '/assets/aistudio/mmexport1796697073250_0c085f36.jpg',
    status: '母带归档',
    sweetness: '无糖去冰',
    leadTrack: '01. 危险女人（平头限定版）',
    initialVotes: 126,
  },
  {
    id: 'YZG-003',
    title: 'THE LIFE OF A SHOWGIRL',
    shortTitle: 'SHOWGIRL 秀女郎',
    artist: '叶志豪 & 冷藏室舞团',
    coverImage: '/assets/aistudio/mmexport1796697075032_b22776f4.jpg',
    status: '泳池限定',
    sweetness: '冰镇微甜',
    leadTrack: '01. 泳池里的钻石胸衣',
    initialVotes: 118,
  },
  {
    id: 'YZG-031',
    title: 'Homogenic (均质椰奶 · 青花瓷和服版)',
    shortTitle: '均质椰奶和服版',
    artist: 'Björk Ye / 比约克·叶',
    coverImage: '/assets/aistudio/Weixin_Image_20261210171756_61000_23_df6e7d37.jpg',
    status: '艺术殿堂',
    sweetness: '冰岛火山矿泉微甜',
    leadTrack: '01. Hunter (冰箱夜行猎手)',
    initialVotes: 109,
  },
  {
    id: 'YZG-006',
    title: 'BRITNEY YE (椰汁布兰妮)',
    shortTitle: '椰汁布兰妮',
    artist: 'MC 凉粉 feat. 叶志豪',
    coverImage: '/assets/aistudio/mmexport1796697076798_42808014.jpg',
    status: '18+ 提示',
    sweetness: '五分糖',
    leadTrack: '01. Work B**ch (去冰版)',
    initialVotes: 95,
  },
  {
    id: 'YZG-014',
    title: '143 (一箱四十三盒椰汁糕)',
    shortTitle: '143 盒已发货',
    artist: 'Katy Ye / 水果叶',
    coverImage: '/assets/aistudio/Weixin_Image_20261208115919_d64c6d8e.png',
    status: '赛博蝶变',
    sweetness: '冰感全糖',
    leadTrack: '01. WOMAN\'S WORLD (椰汁糕的世界)',
    initialVotes: 84,
  },
];

/**
 * 椰诞树 10 个槽位的视觉样式配置（严格还原草图 1 + 1 + 2 + 3 + 3 金字塔结构与粉/黄/薄荷拼贴贴纸底色）
 */
export interface TreeSlotVisual {
  rank: number;
  row: number;
  matColor: string;
  tiltDeg: number;
}

export const TREE_SLOT_VISUALS: TreeSlotVisual[] = [
  // Row 0 (树顶 #1)
  { rank: 1, row: 0, matColor: '#FFF099', tiltDeg: 7 },
  // Row 1 (#2)
  { rank: 2, row: 1, matColor: '#B2F5C8', tiltDeg: 11 },
  // Row 2 (#3, #4)
  { rank: 3, row: 2, matColor: '#FFC2D1', tiltDeg: -10 },
  { rank: 4, row: 2, matColor: '#FFF099', tiltDeg: 5 },
  // Row 3 (#5, #6, #7)
  { rank: 5, row: 3, matColor: '#FF85B3', tiltDeg: 10 },
  { rank: 6, row: 3, matColor: '#FF85B3', tiltDeg: -7 },
  { rank: 7, row: 3, matColor: '#FF85B3', tiltDeg: -11 },
  // Row 4 (#8, #9, #10)
  { rank: 8, row: 4, matColor: '#FFF099', tiltDeg: 12 },
  { rank: 9, row: 4, matColor: '#FFC2D1', tiltDeg: -4 },
  { rank: 10, row: 4, matColor: '#B2F5C8', tiltDeg: -6 },
];

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'coconut', label: '椰汁糕', bgColor: '#CCFF00', accentColor: '#111111' },
  { id: 'vinyl', label: '黑胶仔', bgColor: '#FF85B3', accentColor: '#111111' },
  { id: 'reindeer', label: '椰诞鹿', bgColor: '#FFF099', accentColor: '#D92638' },
  { id: 'pony', label: '小马驹', bgColor: '#FFC2D1', accentColor: '#7C3AED' },
  { id: 'knight', label: '传火人', bgColor: '#1BA9B5', accentColor: '#111111' },
  { id: 'cat', label: '墨镜猫', bgColor: '#B2F5C8', accentColor: '#111111' },
  { id: 'shaxian', label: '沙县蛋', bgColor: '#FDBA74', accentColor: '#111111' },
  { id: 'fridge', label: '冷藏室', bgColor: '#BAE6FD', accentColor: '#0284C7' },
];

export const SEED_DANMAKU: XmasDanmaku[] = [
  {
    id: 'dm-seed-1',
    nickname: '冷藏室二层住户',
    avatarId: 'coconut',
    text: '哦哦哦是椰汁糕大人',
    createdAt: 1766400000000,
  },
  {
    id: 'dm-seed-2',
    nickname: '沙县前排站票',
    avatarId: 'vinyl',
    text: '期待下一次全球巡演',
    createdAt: 1766400060000,
  },
  {
    id: 'dm-seed-3',
    nickname: '彩虹小马后援会',
    avatarId: 'pony',
    text: '期待和小马驹联动!!!',
    createdAt: 1766400120000,
  },
  {
    id: 'dm-seed-4',
    nickname: '传火失败的群友',
    avatarId: 'knight',
    text: '谁把我的椰诞礼盒换成黑魂了啊喂！',
    createdAt: 1766400180000,
  },
  {
    id: 'dm-seed-5',
    nickname: '三万天不孤单',
    avatarId: 'reindeer',
    text: '《三万孤单》必须焊死在树顶！',
    createdAt: 1766400240000,
  },
  {
    id: 'dm-seed-6',
    nickname: '牛马已解冻',
    avatarId: 'cat',
    text: '祝群友 2026 年终奖多到能买十箱椰汁糕',
    createdAt: 1766400300000,
  },
  {
    id: 'dm-seed-7',
    nickname: '真爱餐吧服务员',
    avatarId: 'shaxian',
    text: '平安夜听《牛马椰诞》直接回血 100%',
    createdAt: 1766400360000,
  },
  {
    id: 'dm-seed-8',
    nickname: '4°C 恒温乐评人',
    avatarId: 'fridge',
    text: '椰诞快乐！明年继续产出顶级精神食粮',
    createdAt: 1766400420000,
  },
  {
    id: 'dm-seed-9',
    nickname: '溜溜椰受害者',
    avatarId: 'coconut',
    text: '你没事吧你没事吧椰诞快乐吧！',
    createdAt: 1766400480000,
  },
  {
    id: 'dm-seed-10',
    nickname: '椰宝铁粉',
    avatarId: 'vinyl',
    text: '得物鉴定完毕：这棵树保真！',
    createdAt: 1766400540000,
  },
];

export const QUICK_BLESSING_PRESETS: string[] = [
  '哦哦哦是椰汁糕大人',
  '期待下一次全球巡演',
  '期待和小马驹联动!!!',
  '椰诞快乐！给群友们送一箱椰汁糕',
  '三万孤单冲第一，2026 全员暴富！',
  '保佑我别抽到黑魂礼盒（双手合十）',
];
