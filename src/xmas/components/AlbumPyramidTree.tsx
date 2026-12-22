import React from 'react';
import { TREE_SLOT_VISUALS } from '../data';
import type { XmasAlbumRanked } from '../types';

interface AlbumPyramidTreeProps {
  topTen: XmasAlbumRanked[];
  myVoteAlbumId: string | null;
  highlightedAlbumId: string | null;
  onSelectAlbum: (album: XmasAlbumRanked) => void;
}

const VinylOrnament: React.FC<{
  className: string;
  labelColor: string;
  delay?: string;
}> = ({ className, labelColor, delay = '0s' }) => (
  <div
    className={`xmas-vinyl-ornament pointer-events-none absolute z-30 ${className}`}
    style={{ animationDelay: delay }}
    aria-hidden="true"
  >
    <svg width="36" height="42" viewBox="0 0 36 42" fill="none">
      {/* 金属挂钩 */}
      <path
        d="M18 1C15.5 1 15.5 5 18 6V9"
        stroke="#111111"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="24" r="15.5" fill="#111111" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="18" cy="24" r="12" stroke="#333333" strokeWidth="1" />
      <circle cx="18" cy="24" r="9.2" stroke="#3F3F46" strokeWidth="0.9" />
      <circle cx="18" cy="24" r="5.3" fill={labelColor} stroke="#111111" strokeWidth="1" />
      <circle cx="18" cy="24" r="1.8" fill="#FFFFFF" />
    </svg>
  </div>
);

export const AlbumPyramidTree: React.FC<AlbumPyramidTreeProps> = ({
  topTen,
  myVoteAlbumId,
  highlightedAlbumId,
  onSelectAlbum,
}) => {
  const rows: XmasAlbumRanked[][] = [
    topTen.slice(0, 1), // Row 0: #1
    topTen.slice(1, 2), // Row 1: #2
    topTen.slice(2, 4), // Row 2: #3, #4
    topTen.slice(4, 7), // Row 3: #5, #6, #7
    topTen.slice(7, 10), // Row 4: #8, #9, #10
  ];

  const getVisual = (rank: number) =>
    TREE_SLOT_VISUALS[rank - 1] ?? {
      rank,
      row: 4,
      matColor: '#FFF099',
      tiltDeg: 0,
    };

  return (
    <div className="relative mx-auto w-full max-w-[356px] sm:max-w-[388px] pt-2 pb-2 select-none">
      {/* 手绘荧光酸橙三角形树体与黑色树干底图 */}
      <svg
        className="pointer-events-none absolute inset-x-0 top-5 mx-auto w-[92%] h-[92%] z-0"
        viewBox="0 0 360 400"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* 黑色涂鸦树干 */}
        <path
          d="M162 350 L198 350 L203 398 L157 398 Z"
          fill="#111111"
        />
        {/* 亮酸橙绿三角形树身 */}
        <path
          d="M180 12 L334 348 L26 348 Z"
          fill="#CCFF00"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* 几条手绘枝叶纹理线 */}
        <path
          d="M138 112 L222 118 M102 204 L256 196 M74 294 L288 286"
          stroke="#111111"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          opacity="0.35"
        />
      </svg>

      {/* Top 10 金字塔错落专辑封面层 */}
      <div className="relative z-10 flex flex-col items-center">
        {rows.map((rowAlbums, rowIdx) => (
          <div
            key={rowIdx}
            className={`flex items-center justify-center ${
              rowIdx === 0
                ? 'mb-[-6px] z-30'
                : rowIdx === 1
                ? 'mb-[-10px] z-25'
                : rowIdx === 2
                ? 'gap-2.5 mb-[-10px] z-20'
                : rowIdx === 3
                ? 'gap-1.5 mb-[-8px] z-15'
                : 'gap-2 z-10'
            }`}
          >
            {rowAlbums.map((album) => {
              const visual = getVisual(album.rank);
              const isCrown = album.rank === 1;
              const isMine = myVoteAlbumId === album.id;
              const isBumped = highlightedAlbumId === album.id;

              const sizeClass = isCrown
                ? 'w-[86px] h-[86px] sm:w-[94px] sm:h-[94px]'
                : rowIdx === 1
                ? 'w-[78px] h-[78px] sm:w-[84px] sm:h-[84px]'
                : rowIdx === 2
                ? 'w-[76px] h-[76px] sm:w-[84px] sm:h-[84px]'
                : 'w-[74px] h-[74px] sm:w-[82px] sm:h-[82px]';

              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => onSelectAlbum(album)}
                  aria-label={`第 ${album.rank} 名 ${album.shortTitle}，当前 ${album.votes} 票，点击查看详情或投票`}
                  className={`group relative ${sizeClass} rounded-[14px] border-[2.5px] border-[#111111] p-[3.5px] transition-transform duration-150 ease-out hover:scale-110 hover:z-40 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF2E3B] ${
                    isBumped ? 'xmas-rank-bump ring-4 ring-[#FF2E3B]' : ''
                  }`}
                  style={{
                    backgroundColor: visual.matColor,
                    transform: `rotate(${visual.tiltDeg}deg)`,
                    boxShadow: isCrown
                      ? '4px 4px 0 #111111'
                      : '2.5px 2.5px 0 #111111',
                  }}
                >
                  {/* 树顶 #1 皇冠星星贴纸 */}
                  {isCrown && (
                    <span
                      className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 rounded-md border-2 border-[#111111] bg-[#FF2E3B] px-1.5 py-0.5 text-[10px] font-black tracking-tight text-white whitespace-nowrap"
                      style={{ boxShadow: '2px 2px 0 #111111' }}
                    >
                      TOP 1
                    </span>
                  )}

                  {/* 封面图容器 */}
                  <div className="relative w-full h-full overflow-hidden rounded-[9px] border-[1.5px] border-[#111111] bg-[#111111]">
                    <img
                      src={album.coverImage}
                      alt={album.shortTitle}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      className="w-full h-full object-cover object-top transition-transform duration-200 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                      }}
                    />

                    {/* 左上角名次编号 */}
                    {!isCrown && (
                      <span className="absolute top-0.5 left-0.5 rounded bg-[#111111]/90 px-1 py-[1px] font-mono text-[10px] font-bold leading-none text-[#CCFF00] tabular-nums">
                        #{album.rank}
                      </span>
                    )}

                    {/* 底部渐变蒙版 + 专辑短名 */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-1 pt-3 pb-0.5 text-left">
                      <p className="truncate text-[10px] font-bold leading-tight text-white">
                        {album.shortTitle}
                      </p>
                    </div>
                  </div>

                  {/* 我投的票标记 */}
                  {isMine && (
                    <span
                      className="absolute -bottom-2 -right-2 z-20 rounded border-[1.5px] border-[#111111] bg-[#CCFF00] px-1 py-0.5 text-[9px] font-black leading-none text-[#111111] whitespace-nowrap"
                      style={{ boxShadow: '1.5px 1.5px 0 #111111' }}
                    >
                      已投
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* 缠绕在圣诞树上的彩色灯串 SVG 覆盖层（不阻挡点击） */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
        viewBox="0 0 360 390"
        fill="none"
        aria-hidden="true"
      >
        {/* 第一圈灯串 */}
        <path
          d="M118 112 Q180 144 242 122"
          stroke="#111111"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle className="xmas-bulb" cx="132" cy="120" r="4.5" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.4s' }} cx="164" cy="131" r="4.5" fill="#FFD600" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.8s' }} cx="198" cy="133" r="4.5" fill="#1BA9B5" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '1.1s' }} cx="230" cy="126" r="4.5" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />

        {/* 第二圈灯串 */}
        <path
          d="M92 174 Q180 212 268 184"
          stroke="#111111"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle className="xmas-bulb" style={{ animationDelay: '0.2s' }} cx="108" cy="183" r="4.8" fill="#FFD600" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.6s' }} cx="144" cy="195" r="4.8" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '1.0s' }} cx="182" cy="200" r="4.8" fill="#CCFF00" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '1.4s' }} cx="220" cy="196" r="4.8" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.3s' }} cx="254" cy="188" r="4.8" fill="#FFD600" stroke="#111" strokeWidth="1.2" />

        {/* 第三圈灯串 */}
        <path
          d="M66 248 Q180 288 294 244"
          stroke="#111111"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle className="xmas-bulb" style={{ animationDelay: '0.5s' }} cx="86" cy="257" r="5" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.9s' }} cx="126" cy="268" r="5" fill="#CCFF00" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.1s' }} cx="170" cy="274" r="5" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '1.2s' }} cx="218" cy="269" r="5" fill="#FFD600" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.7s' }} cx="262" cy="256" r="5" fill="#1BA9B5" stroke="#111" strokeWidth="1.2" />

        {/* 第四圈底部灯串 */}
        <path
          d="M58 318 Q182 362 308 334"
          stroke="#111111"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle className="xmas-bulb" style={{ animationDelay: '0.2s' }} cx="80" cy="328" r="5" fill="#FFD600" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.8s' }} cx="128" cy="341" r="5" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '1.3s' }} cx="182" cy="347" r="5" fill="#1BA9B5" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '0.4s' }} cx="236" cy="344" r="5" fill="#CCFF00" stroke="#111" strokeWidth="1.2" />
        <circle className="xmas-bulb" style={{ animationDelay: '1.0s' }} cx="284" cy="338" r="5" fill="#FF2E3B" stroke="#111" strokeWidth="1.2" />
      </svg>

      {/* 悬挂在树上的黑胶唱片饰品（呼应手稿 4 枚黑胶吊饰） */}
      <VinylOrnament className="top-[20%] right-[16%]" labelColor="#CCFF00" delay="0s" />
      <VinylOrnament className="top-[45%] left-[44%]" labelColor="#FF2E3B" delay="-1.2s" />
      <VinylOrnament className="top-[66%] right-[14%]" labelColor="#FFD600" delay="-2.3s" />
      <VinylOrnament className="top-[78%] left-[19%]" labelColor="#FF85B3" delay="-0.7s" />
    </div>
  );
};
