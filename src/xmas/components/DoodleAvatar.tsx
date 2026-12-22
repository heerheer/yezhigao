import React from 'react';
import { AVATAR_PRESETS } from '../data';
import type { AvatarPresetId } from '../types';

interface DoodleAvatarProps {
  avatarId: AvatarPresetId;
  size?: number;
  className?: string;
}

export const DoodleAvatar: React.FC<DoodleAvatarProps> = ({
  avatarId,
  size = 24,
  className = '',
}) => {
  const preset =
    AVATAR_PRESETS.find((p) => p.id === avatarId) ?? AVATAR_PRESETS[0];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border-2 border-[#111111] shrink-0 overflow-hidden ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: preset.bgColor,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 32"
        width={size - 2}
        height={size - 2}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {avatarId === 'coconut' && (
          <>
            <rect
              x="7"
              y="8"
              width="18"
              height="16"
              rx="4"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2.2"
            />
            <circle cx="13" cy="15" r="1.6" fill="#111111" />
            <circle cx="19" cy="15" r="1.6" fill="#111111" />
            <path
              d="M12.5 19.5C14 21 18 21 19.5 19.5"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        )}

        {avatarId === 'vinyl' && (
          <>
            <circle
              cx="16"
              cy="16"
              r="11"
              fill="#111111"
              stroke="#111111"
              strokeWidth="1.5"
            />
            <circle cx="16" cy="16" r="7.5" stroke="#444444" strokeWidth="1" />
            <circle cx="16" cy="16" r="4.2" fill="#CCFF00" />
            <circle cx="16" cy="16" r="1.5" fill="#111111" />
          </>
        )}

        {avatarId === 'reindeer' && (
          <>
            <path
              d="M10 10L8 5M10 8L12.5 6M22 10L24 5M22 8L19.5 6"
              stroke="#111111"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="16"
              cy="18"
              r="8"
              fill="#D99B66"
              stroke="#111111"
              strokeWidth="2"
            />
            <circle cx="13" cy="16.5" r="1.4" fill="#111111" />
            <circle cx="19" cy="16.5" r="1.4" fill="#111111" />
            <circle cx="16" cy="20" r="2.5" fill="#FF2E3B" stroke="#111111" strokeWidth="1.2" />
          </>
        )}

        {avatarId === 'pony' && (
          <>
            <path
              d="M11 9L14 5L16 10"
              fill="#FF85B3"
              stroke="#111111"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle
              cx="16"
              cy="18"
              r="8.5"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2"
            />
            <circle cx="13" cy="16.5" r="1.6" fill="#7C3AED" />
            <circle cx="19" cy="16.5" r="1.6" fill="#7C3AED" />
            <path
              d="M13.5 21C15 22.3 17 22.3 18.5 21"
              stroke="#111111"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {avatarId === 'knight' && (
          <>
            <path
              d="M8 25V14C8 9.5 11.5 6 16 6C20.5 6 24 9.5 24 14V25H8Z"
              fill="#D4D4D8"
              stroke="#111111"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="10.5" y="13.5" width="11" height="3" fill="#111111" />
            <line x1="16" y1="16.5" x2="16" y2="23" stroke="#111111" strokeWidth="2" />
          </>
        )}

        {avatarId === 'cat' && (
          <>
            <path
              d="M8 14L9 7L14 11H18L23 7L24 14C25 19.5 21.5 24.5 16 24.5C10.5 24.5 7 19.5 8 14Z"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="9.5" y="14" width="5.5" height="3.8" rx="1" fill="#111111" />
            <rect x="17" y="14" width="5.5" height="3.8" rx="1" fill="#111111" />
            <line x1="15" y1="15.5" x2="17" y2="15.5" stroke="#111111" strokeWidth="1.8" />
          </>
        )}

        {avatarId === 'shaxian' && (
          <>
            <ellipse
              cx="16"
              cy="17"
              rx="8"
              ry="9.5"
              fill="#A16207"
              stroke="#111111"
              strokeWidth="2"
            />
            <circle cx="13.5" cy="15.5" r="1.4" fill="#FFFFFF" />
            <circle cx="18.5" cy="15.5" r="1.4" fill="#FFFFFF" />
            <path
              d="M13.5 20.5H18.5"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {avatarId === 'fridge' && (
          <>
            <rect
              x="9"
              y="5"
              width="14"
              height="22"
              rx="2.5"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2"
            />
            <line x1="9" y1="14" x2="23" y2="14" stroke="#111111" strokeWidth="2" />
            <line x1="20" y1="8.5" x2="20" y2="11.5" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
            <line x1="20" y1="17" x2="20" y2="21.5" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </span>
  );
};
