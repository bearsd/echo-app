"use client";

type Props = {
  size?: number;
  className?: string;
};

/**
 * AI 脑暴小机器人 - 和 InspirationLogo 同款 Q 萌风。
 * - 圆头主体 + 两根小天线
 * - 黑豆眼 + 腮红 + 笑嘴
 * - 脑袋里 3 个跳动小点（"思考中"）
 * - 颜色用粉紫色族区分灵感（黄色族）
 */
export function AIBrainLogo({ size = 32, className = "" }: Props) {
  return (
    <div className={className} style={{ width: size, height: size }}>
      <style>{`
        @keyframes ai-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        @keyframes ai-dot {
          0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
          30% { opacity: 1; transform: translateY(-1.5px); }
        }
        @keyframes ai-antenna {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        .ai-bob { animation: ai-bob 2.8s ease-in-out infinite; transform-origin: 50% 70%; }
        .ai-d1 { animation: ai-dot 1.4s ease-in-out infinite; }
        .ai-d2 { animation: ai-dot 1.4s ease-in-out 0.2s infinite; }
        .ai-d3 { animation: ai-dot 1.4s ease-in-out 0.4s infinite; }
        .ai-ant-l { animation: ai-antenna 2.4s ease-in-out infinite; transform-origin: 44px 22px; }
        .ai-ant-r { animation: ai-antenna 2.4s ease-in-out infinite reverse; transform-origin: 76px 22px; }
      `}</style>

      <svg
        width="100%"
        height="100%"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="AI"
      >
        <defs>
          {/* 头部 - 粉紫渐变 */}
          <radialGradient id="ai-head" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFE0F0" />
            <stop offset="55%" stopColor="#E0A8D8" />
            <stop offset="100%" stopColor="#B07AC0" />
          </radialGradient>
          {/* 腮红 */}
          <radialGradient id="ai-cheek" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF8FAE" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FF8FAE" stopOpacity="0" />
          </radialGradient>
          {/* 天线小球光晕 */}
          <radialGradient id="ai-bulb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF6D5" />
            <stop offset="100%" stopColor="#F4B948" />
          </radialGradient>
        </defs>

        {/* 左天线 */}
        <g className="ai-ant-l">
          <line
            x1="44"
            y1="32"
            x2="40"
            y2="14"
            stroke="#B07AC0"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="14" r="4" fill="url(#ai-bulb)" />
        </g>
        {/* 右天线 */}
        <g className="ai-ant-r">
          <line
            x1="76"
            y1="32"
            x2="80"
            y2="14"
            stroke="#B07AC0"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="80" cy="14" r="4" fill="url(#ai-bulb)" />
        </g>

        <g className="ai-bob">
          {/* 头部主体 - 大圆 */}
          <circle cx="60" cy="60" r="32" fill="url(#ai-head)" />

          {/* 顶部弯弧高光 */}
          <path
            d="M 42 44
               Q 44 34 56 32"
            stroke="#FFE0F0"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />

          {/* 腮红 */}
          <ellipse cx="44" cy="66" rx="7" ry="4.5" fill="url(#ai-cheek)" />
          <ellipse cx="76" cy="66" rx="7" ry="4.5" fill="url(#ai-cheek)" />

          {/* 黑豆眼 + 高光 */}
          <ellipse cx="50" cy="58" rx="3" ry="3.6" fill="#2C1810" />
          <ellipse cx="70" cy="58" rx="3" ry="3.6" fill="#2C1810" />
          <circle cx="51" cy="56.8" r="1.2" fill="#FFFFFF" />
          <circle cx="71" cy="56.8" r="1.2" fill="#FFFFFF" />

          {/* 微笑 */}
          <path
            d="M 52 70 Q 60 76 68 70"
            stroke="#2C1810"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* 底部三个"思考中"小点 */}
          <circle cx="52" cy="85" r="1.8" fill="#FFFFFF" className="ai-d1" />
          <circle cx="60" cy="85" r="1.8" fill="#FFFFFF" className="ai-d2" />
          <circle cx="68" cy="85" r="1.8" fill="#FFFFFF" className="ai-d3" />
        </g>
      </svg>
    </div>
  );
}
