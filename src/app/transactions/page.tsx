"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
  X,
} from "lucide-react";
import Link from "next/link";
import { getTransactions } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Transaction } from "@/lib/types";
import TransactionCard from "@/components/TransactionCard";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [sortNewest, setSortNewest] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTransactions(getTransactions());
    setMounted(true);
  }, []);

  const filtered = transactions
    .filter((t) => {
      if (filter !== "all" && t.type !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          t.purpose.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.paidTo.toLowerCase().includes(q) ||
          t.notes?.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      const dateCompare = new Date(b.date).getTime() - new Date(a.date).getTime();
      return sortNewest ? dateCompare : -dateCompare;
    });

  if (!mounted) return null;

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Transactions</h1>
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setSortNewest(!sortNewest)}
            className="w-9 h-9 rounded-xl bg-card flex items-center justify-center"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search transactions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-12 bg-card border border-border/50 rounded-2xl pl-10 pr-10 text-sm outline-none focus:border-primary transition-colors"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {(["all", "income", "expense"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-all capitalize",
              filter === f
                ? f === "income"
                  ? "bg-primary text-white"
                  : f === "expense"
                  ? "bg-danger text-white"
                  : "bg-foreground text-background"
                : "bg-card text-muted-foreground border border-border/50"
            )}
          >
            {f === "income" && <TrendingUp className="w-3.5 h-3.5" />}
            {f === "expense" && <TrendingDown className="w-3.5 h-3.5" />}
            {f === "all" ? "All" : f}
          </button>
        ))}
      </div>

      {/* Transaction Count */}
      <p className="text-xs text-muted-foreground mb-3">
        {filtered.length} transaction{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* List */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 rounded-full bg-card flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No transactions found</p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {filtered.map((t) => (
              <TransactionCard key={t.id} transaction={t} />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}