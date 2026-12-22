import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

/**
 * Custom geometric brand mark for «Радуга Декор» (Kazan).
 * Three layered mineral arches referencing both rainbow ("Радуга") and plaster trowel strokes.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showSubtitle = false,
  className = '',
}) => {
  const isLight = variant === 'light';
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 44 : 32;
  const titleCls =
    size === 'sm'
      ? 'text-[15px]'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl'
        : 'text-[17px]';

  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap ${className}`}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill={isLight ? 'rgba(255,255,255,0.12)' : '#17191C'}
          stroke={isLight ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.1)'}
          strokeWidth="1.2"
        />
        {/* Outer architectural rainbow/trowel arch */}
        <path
          d="M9 28C9 19.7157 13.9249 13 20 13C26.0751 13 31 19.7157 31 28"
          stroke={isLight ? '#F5EEE2' : '#D8C3A8'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Middle arch */}
        <path
          d="M13.2 28C13.2 22.0353 16.2445 17.2 20 17.2C23.7555 17.2 26.8 22.0353 26.8 28"
          stroke={isLight ? '#D4B08C' : '#9E7854'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Inner arch */}
        <path
          d="M17.3 28C17.3 24.4101 18.5088 21.5 20 21.5C21.4912 21.5 22.7 24.4101 22.7 28"
          stroke={isLight ? '#9BB2C4' : '#6A8396'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Crisp baseline */}
        <line
          x1="8.5"
          y1="28.8"
          x2="31.5"
          y2="28.8"
          stroke={isLight ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.45)'}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${titleCls} ${
            isLight ? 'text-white' : 'text-[#17191C]'
          }`}
        >
          Радуга Декор
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 text-[11px] font-medium ${
              isLight ? 'text-white/75' : 'text-[#5A5F66]'
            }`}
          >
            Казань · Калинина, 60
          </span>
        )}
      </span>
    </span>
  );
};
