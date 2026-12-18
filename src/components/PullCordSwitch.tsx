import { useState } from 'react';

interface PullCordSwitchProps {
  isDark: boolean;
  onToggle: () => void;
}

export default function PullCordSwitch({ isDark, onToggle }: PullCordSwitchProps) {
  const [pulling, setPulling] = useState(false);

  const handlePull = () => {
    if (pulling) return;
    setPulling(true);
    onToggle();
    window.setTimeout(() => {
      setPulling(false);
    }, 520);
  };

  return (
    <div className="pointer-events-none fixed top-0 right-4 z-50 sm:right-7 md:right-9">
      <div className={`pull-cord-anchor ${pulling ? 'pull-cord-yank' : ''}`}>
        <button
          type="button"
          onClick={handlePull}
          aria-pressed={isDark}
          aria-label={isDark ? 'Pull cord to switch to light mode' : 'Pull cord to switch to dark charcoal mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark charcoal mode'}
          className="pointer-events-auto group relative flex flex-col items-center cursor-pointer focus-visible:outline-offset-4 rounded-b-full pb-2"
        >
          {/* Braided linen pull cord hanging from top edge (extended slightly so knob sits cleanly below header) */}
          <span
            className="braided-cord block w-[3px] h-[96px] sm:h-[138px] md:h-[168px] -mt-8 transition-colors"
            aria-hidden="true"
          />

          {/* Subtle brass ferrule collar */}
          <span
            className="block h-[5px] w-[7px] rounded-t-[2px] border border-[#7A5E28]/50"
            style={{
              background: 'linear-gradient(90deg, #8B6D34 0%, #E7CE8A 48%, #7E622B 100%)',
            }}
            aria-hidden="true"
          />

          {/* Turned wooden acorn/teardrop pull knob */}
          <span className="relative -mt-[1px] block h-[34px] w-[20px] sm:h-[40px] sm:w-[23px] transition-transform duration-150 group-hover:scale-105">
            <svg viewBox="0 0 28 48" className="h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.32)]" aria-hidden="true">
              <defs>
                <radialGradient id="walnutKnobLight" cx="38%" cy="32%" r="72%">
                  <stop offset="0%" stopColor={isDark ? '#C58A58' : '#A96B3F'} />
                  <stop offset="48%" stopColor={isDark ? '#8C5630' : '#6F3D1E'} />
                  <stop offset="100%" stopColor={isDark ? '#432512' : '#2E1709'} />
                </radialGradient>
              </defs>
              {/* Turned wooden teardrop body */}
              <path
                d="M14 2C11.5 2 10.8 4.2 10.5 7.5C10.1 11.4 7.8 14.5 5.4 19C3 23.6 1.5 28.4 1.5 33.2C1.5 41.2 7 46.5 14 46.5C21 46.5 26.5 41.2 26.5 33.2C26.5 28.4 25 23.6 22.6 19C20.2 14.5 17.9 11.4 17.5 7.5C17.2 4.2 16.5 2 14 2Z"
                fill="url(#walnutKnobLight)"
              />
              {/* Subtle vertical woodgrain specular highlight */}
              <path
                d="M10.8 16.5C8.5 21.5 6.8 27 6.8 32.5C6.8 36.2 7.8 39.2 9.4 41.2"
                fill="none"
                stroke="#F5D9B5"
                strokeOpacity="0.32"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Subtle top turned ridge */}
              <ellipse cx="14" cy="4.2" rx="3.4" ry="1.2" fill="#2A1407" fillOpacity="0.45" />
            </svg>
          </span>

          {/* Quiet label appearing on hover */}
          <span
            className="pointer-events-none absolute top-[100%] right-0 mt-1 rounded-md border border-[#1C1917]/15 bg-[#F2EFEA]/95 px-2.5 py-1 text-[11px] font-medium text-[#1C1917] whitespace-nowrap opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 dark:border-[#F0ECE6]/15 dark:bg-[#24211F]/95 dark:text-[#F0ECE6]"
          >
            {isDark ? 'Light mode' : 'Dark mode'}
          </span>
        </button>
      </div>
    </div>
  );
}
