import { lazy, Suspense, useState, useEffect } from "react";
import { Terminal, MessageSquare, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

// Lazy-loaded so the chat UI is not part of the initial portfolio bundle.
const ChatPanel = lazy(() => import("./ChatPanel"));

export function AskPiyushAI() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Sync state with open/close events from command palette or other components
  useEffect(() => {
    const handleCloseEvent = () => setOpen(false);
    const handleOpenEvent = () => setOpen(true);
    window.addEventListener("close-ai-chat", handleCloseEvent);
    window.addEventListener("open-ai-chat", handleOpenEvent);
    return () => {
      window.removeEventListener("close-ai-chat", handleCloseEvent);
      window.removeEventListener("open-ai-chat", handleOpenEvent);
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {!open && (
          <div className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-50">
            {/* Tooltip on Desktop */}
            <AnimatePresence>
              {hovered && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="pointer-events-none absolute bottom-full right-0 mb-3 hidden sm:flex items-center gap-2 whitespace-nowrap border border-border bg-surface px-3 py-1.5 text-xs font-mono font-medium text-text shadow-lg"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  <span>Ask my AI assistant</span>
                  <span className="text-[10px] text-text-muted border border-border px-1 py-0.2 rounded-2xs">
                    CLI
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Circular Floating Chat Launcher */}
            <motion.button
              type="button"
              onClick={() => setOpen(true)}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setHovered(true)}
              onBlur={() => setHovered(false)}
              aria-label="Ask Piyush's AI assistant"
              aria-haspopup="dialog"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-[#141414] bg-[#141414] text-white shadow-md transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 cursor-pointer"
            >
              {/* Subtle Static Online Status Indicator */}
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 h-3 w-3 rounded-full border-2 border-[#141414] bg-success"
              />

              {/* Terminal / Assistant Icon */}
              <div className="flex items-center justify-center">
                <Terminal className="h-5 w-5 text-white transition-transform duration-200 group-hover:scale-105" />
              </div>
            </motion.button>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Chat Panel with clean loading indicator */}
      {open && (
        <Suspense
          fallback={
            <div
              role="status"
              aria-label="Loading AI assistant"
              className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-[60] flex items-center gap-2.5 rounded-[10px] border border-border bg-surface px-4 py-3 text-xs font-medium text-text shadow-lg"
            >
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              <span>Opening Piyush AI…</span>
            </div>
          }
        >
          <ChatPanel onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
