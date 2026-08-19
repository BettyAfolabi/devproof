"use client";

import { motion } from "framer-motion";

type StatusVariant = "info" | "error";

export function StatusMessage({
  children,
  variant = "info",
}: {
  children: React.ReactNode;
  variant?: StatusVariant;
}) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={
        variant === "error"
          ? "text-sm text-red-600 dark:text-red-400"
          : "text-sm text-zinc-600 dark:text-zinc-400"
      }
    >
      {children}
    </motion.p>
  );
}