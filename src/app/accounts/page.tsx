"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Wallet,
  Landmark,
  Smartphone,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { getAccounts, getTransactions } from "@/lib/storage";
import { Account, Transaction } from "@/lib/types";
import { formatCurrency, getAccountStats, cn } from "@/lib/utils";

const iconMap: Record<string, any> = {
  Wallet, Landmark, Smartphone,
};

const typeColors: Record<string, string> = {
  cash: "bg-green-50 dark:bg-green-950/30 text-green-500",
  bank: "bg-blue-50 dark:bg-blue-950/30 text-blue-500",
  upi: "bg-purple-50 dark:bg-purple-950/30 text-purple-500",
  wallet: "bg-amber-50 dark:bg-amber-950/30 text-amber-500",
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setAccounts(getAccounts());
    setTransactions(getTransactions());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Accounts</h1>
        <div className="ml-auto">
          <Link
            href="/transfer"
            className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-white rounded-xl text-xs font-semibold"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            Transfer
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        {accounts.map((account, i) => {
          const stats = getAccountStats(transactions, account.id);
          const Icon = iconMap[account.icon] || Wallet;

          return (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-5 border border-border/50"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", typeColors[account.type])}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{account.name}</h3>
                    <span className="text-[10px] text-muted-foreground capitalize">{account.type}</span>
                  </div>
                </div>
                <p className="text-lg font-bold">{formatCurrency(stats.balance)}</p>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1 text-primary">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span className="font-medium">{formatCurrency(stats.income)}</span>
                </div>
                <div className="flex items-center gap-1 text-danger">
                  <TrendingDown className="w-3.5 h-3.5" />
                  <span className="font-medium">{formatCurrency(stats.expense)}</span>
                </div>
                <div className="text-muted-foreground ml-auto">{stats.count} txns</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}