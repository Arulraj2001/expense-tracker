"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  value: string;
  icon: ReactNode;
  color?: "green" | "red" | "blue" | "amber";
  className?: string;
  index?: number;
}

export default function StatCard({ title, value, icon, color = "green", className, index = 0 }: Props) {
  const colorClasses = {
    green: "bg-accent text-primary",
    red: "bg-red-50 dark:bg-red-950/30 text-danger",
    blue: "bg-blue-50 dark:bg-blue-950/30 text-blue-500",
    amber: "bg-amber-50 dark:bg-amber-950/30 text-amber-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn("bg-card rounded-2xl p-4 border border-border/50", className)}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", colorClasses[color])}>
          {icon}
        </div>
      </div>
      <p className="text-xl font-bold">{value}</p>
    </motion.div>
  );
}