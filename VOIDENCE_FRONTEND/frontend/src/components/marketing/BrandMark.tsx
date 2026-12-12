import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 'md', className = '' }) => {
  const dims = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';

  return (
    <div
      className={`${dims} rounded-md bg-void-surface border border-void-border surface-hairline flex items-center justify-center shrink-0 ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5"
        aria-hidden="true"
      >
        {/* Outer Shield Frame */}
        <path
          d="M16 3L27 7.5V15.5C27 22.2 22.3 27.6 16 29.5C9.7 27.6 5 22.2 5 15.5V7.5L16 3Z"
          stroke="#C8CDD4"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Inner Geometric V Trace */}
        <path
          d="M10.5 11.5L16 22L21.5 11.5"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Verification Signal Node */}
        <circle cx="16" cy="11.5" r="1.6" fill="#10B981" />
      </svg>
    </div>
  );
};
