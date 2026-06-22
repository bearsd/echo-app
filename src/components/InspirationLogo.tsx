"use client";

type Props = {
  size?: number;
  className?: string;
};

/**
 * 复刻 logo.jpg 的 Q 版灯泡。
 * 关键特征（来自参考图）：
 *  - 大圆头（不是传统灯泡型，更接近一个气球头）
 *  - 顶部一根小尖角 / 把柄
 *  - 头顶左侧一道粉色弯弧（高光/反光感）
 *  - 底部一个小灰色小座（很小）
 *  - 黑豆眼、粉腮红、小笑嘴
 *  - 右上一颗 4 角小星（橙黄）
 */
export function InspirationLogo({ size = 120, className = "" }: Props) {
  return (
    <div className={className} style={{ width: size, height: size }}>
      <style>{`
        @keyframes logo-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes logo-star {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.25); opacity: 1; }
        }
        .logo-bob { animation: logo-bob 3.5s ease-in-out infinite; transform-origin: 50% 70%; }
        .logo-star { animation: logo-star 2.4s ease-in-out infinite; transform-origin: 92px 24px; }
      `}</style>

      <svg
        width="100%"
        height="100%"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="灵感"
      >
        <defs>
          {/* 头部主体 - 暖黄渐变 */}
          <radialGradient id="head" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFF1B8" />
            <stop offset="55%" stopColor="#FFD159" />
            <stop offset="100%" stopColor="#F0A832" />
          </radialGradient>
          {/* 腮红 */}
          <radialGradient id="cheek" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF8FAE" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FF8FAE" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g className="logo-bob">
          {/* 顶部小尖角 / 把柄 */}
          <path
            d="M 60 12
               L 64 24
               L 56 24 Z"
            fill="#F0A832"
          />

          {/* 头部主体 - 大圆 */}
          <circle cx="60" cy="58" r="32" fill="url(#head)" />

          {/* 顶部内侧 粉色弯弧高光 - logo.jpg 的标志性 */}
          <path
            d="M 42 42
               Q 44 32 56 30"
            stroke="#FF8FAE"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            opacity="0.75"
          />

          {/* 腮红 */}
          <ellipse cx="44" cy="64" rx="7" ry="4.5" fill="url(#cheek)" />
          <ellipse cx="76" cy="64" rx="7" ry="4.5" fill="url(#cheek)" />

          {/* 黑豆豆眼 + 高光 */}
          <ellipse cx="50" cy="56" rx="3" ry="3.6" fill="#2C1810" />
          <ellipse cx="70" cy="56" rx="3" ry="3.6" fill="#2C1810" />
          <circle cx="51" cy="54.8" r="1.2" fill="#FFFFFF" />
          <circle cx="71" cy="54.8" r="1.2" fill="#FFFFFF" />

          {/* 微笑 */}
          <path
            d="M 52 68 Q 60 75 68 68"
            stroke="#2C1810"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* 底部小灰座 */}
          <rect x="56" y="90" width="8" height="3" rx="1" fill="#B8B0A0" />
          <rect x="57" y="93" width="6" height="2" rx="0.8" fill="#9E9685" />
        </g>

        {/* 右上小星 */}
        <g className="logo-star">
          <path
            d="M 92 16 L 94 22 L 100 24 L 94 26 L 92 32 L 90 26 L 84 24 L 90 22 Z"
            fill="#F0A832"
          />
        </g>
      </svg>
    </div>
  );
}
