"use client";

import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Briefcase,
  Building2,
  Laptop,
  Percent,
  Undo2,
  Gift,
  Home,
  TrendingUp,
  UtensilsCrossed,
  ShoppingCart,
  Fuel,
  Building,
  Zap,
  Droplets,
  Wifi,
  Smartphone,
  ShoppingBag,
  Plane,
  HeartPulse,
  BookOpen,
  Clapperboard,
  Shield,
  FileText,
  HandHeart,
  CreditCard,
  Wallet,
  Landmark,
} from "lucide-react";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { Transaction } from "@/lib/types";

const iconMap: Record<string, React.ComponentType<any>> = {
  Briefcase, Building2, Laptop, Percent, Undo2, Gift, Home, TrendingUp,
  UtensilsCrossed, ShoppingCart, Fuel, Building, Zap, Droplets, Wifi,
  Smartphone, ShoppingBag, Plane, HeartPulse, BookOpen, Clapperboard,
  Shield, FileText, HandHeart, CreditCard, Wallet, Landmark, MoreHorizontal,
};

interface Props {
  transaction: Transaction;
  onEdit?: (t: Transaction) => void;
  onDelete?: (id: string) => void;
}

export default function TransactionCard({ transaction: t, onEdit, onDelete }: Props) {
  const IconComponent = iconMap[t.category] || MoreHorizontal;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileTap={{ scale: 0.98 }}
      className="bg-card rounded-2xl p-4 flex items-center gap-3 cursor-pointer active:scale-[0.98] transition-transform"
    >
      <div
        className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
          t.type === "income"
            ? "bg-accent text-primary"
            : "bg-red-50 dark:bg-red-950/30 text-danger"
        )}
      >
        <IconComponent className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm truncate">{t.purpose}</span>
          {t.paidTo && (
            <span className="text-xs text-muted-foreground truncate">
              • {t.paidTo}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-muted-foreground">{formatDate(t.date)}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
            {t.account}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0">
        <div
          className={cn(
            "font-bold text-sm flex items-center gap-0.5",
            t.type === "income" ? "text-primary" : "text-danger"
          )}
        >
          {t.type === "income" ? (
            <ArrowUpRight className="w-3.5 h-3.5" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5" />
          )}
          {formatCurrency(t.amount)}
        </div>
        <span
          className={cn(
            "text-[10px] px-1.5 py-0.5 rounded-full mt-1 inline-block",
            t.status === "completed"
              ? "bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400"
              : t.status === "pending"
              ? "bg-yellow-50 text-yellow-600 dark:bg-yellow-950/30 dark:text-yellow-400"
              : "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400"
          )}
        >
          {t.status}
        </span>
      </div>
    </motion.div>
  );
}