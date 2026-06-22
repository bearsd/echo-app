"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function Markdown({
  content,
  compact = false,
}: {
  content: string;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "text-[14px] leading-relaxed"
          : "text-[15px] leading-relaxed"
      }
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noreferrer"
              className="text-violet-600 underline underline-offset-2 hover:text-violet-700"
              onClick={(e) => e.stopPropagation()}
            />
          ),
          code: ({ className, children, ...rest }) => {
            const isBlock = /\n/.test(String(children ?? ""));
            if (isBlock) {
              return (
                <pre className="bg-zinc-100 rounded-lg p-3 overflow-x-auto text-[13px] my-2">
                  <code className={className} {...rest}>
                    {children}
                  </code>
                </pre>
              );
            }
            return (
              <code
                className="bg-zinc-100 rounded px-1.5 py-0.5 text-[13px] font-mono"
                {...rest}
              >
                {children}
              </code>
            );
          },
          ul: ({ ...props }) => (
            <ul className="list-disc pl-5 my-1 space-y-0.5" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal pl-5 my-1 space-y-0.5" {...props} />
          ),
          h1: ({ ...props }) => (
            <h1 className="text-lg font-semibold my-2" {...props} />
          ),
          h2: ({ ...props }) => (
            <h2 className="text-base font-semibold my-2" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-[15px] font-semibold my-1.5" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote
              className="border-l-2 border-zinc-300 pl-3 text-zinc-600 my-2"
              {...props}
            />
          ),
          p: ({ ...props }) => <p className="my-1" {...props} />,
          hr: () => <hr className="my-3 border-zinc-200" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
