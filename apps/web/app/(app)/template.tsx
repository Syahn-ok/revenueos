"use client";

import { motion } from "framer-motion";

/**
 * Next.js remounts `template.tsx` on every navigation within this segment
 * (unlike layout.tsx, which persists) — so a fresh 3D entrance plays on every
 * route change with zero extra state and, critically, no AnimatePresence
 * exit gate: there's nothing to wait on, the old tree is simply gone and the
 * new one mounts and animates in immediately. See ANIMATION_SYSTEM.md for why
 * that matters more than it sounds.
 */
export default function AppTemplate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, rotateX: -6, y: 18, transformPerspective: 1200 }}
      animate={{ opacity: 1, rotateX: 0, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: "top center" }}
      className="flex w-full flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
