"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  X,
  CircleDollarSign,
  AlertTriangle,
  Check,
  PiggyBank,
} from "lucide-react";
import Link from "next/link";
import { getTransactions, getBudgets, saveBudget, deleteBudget } from "@/lib/storage";
import { Transaction, Budget } from "@/lib/types";
import { formatCurrency, cn, getExpenseThisMonth } from "@/lib/utils";
import { EXPENSE_CATEGORIES, MONTHLY_BUDGET } from "@/lib/constants";

export default function BudgetPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTransactions(getTransactions());
    setBudgets(getBudgets());
    setMounted(true);
  }, []);

  const expense = getExpenseThisMonth(transactions);
  const budgetUsed = (expense / MONTHLY_BUDGET) * 100;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const categoryBudgets = budgets
    .filter((b) => b.month === currentMonth && b.year === currentYear)
    .map((b) => {
      const spent = transactions
        .filter((t) => {
          const d = new Date(t.date);
          return t.type === "expense" && t.category === b.category && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        })
        .reduce((s, t) => s + t.amount, 0);
      return { ...b, spent, remaining: Math.max(0, b.amount - spent), percentage: Math.min(100, Math.round((spent / b.amount) * 100)) };
    });

  const handleAddBudget = () => {
    if (!newCategory || !newAmount) return;
    saveBudget({
      id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15),
      category: newCategory,
      amount: Number(newAmount),
      month: currentMonth,
      year: currentYear,
    });
    setBudgets(getBudgets());
    setShowAdd(false);
    setNewCategory("");
    setNewAmount("");
  };

  const handleDeleteBudget = (id: string) => {
    deleteBudget(id);
    setBudgets(getBudgets());
  };

  if (!mounted) return null;

  const totalBudget = categoryBudgets.reduce((s, b) => s + b.amount, 0);
  const totalSpent = categoryBudgets.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Budget</h1>
        <div className="ml-auto">
          <button
            onClick={() => setShowAdd(true)}
            className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Monthly Budget */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-2xl p-5 border border-border/50 mb-4"
      >
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">Monthly Budget</h3>
          <span className="text-xs text-muted-foreground">{formatCurrency(expense)} / {formatCurrency(MONTHLY_BUDGET)}</span>
        </div>
        <div className="h-4 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(budgetUsed, 100)}%` }}
            transition={{ duration: 1 }}
            className={`h-full rounded-full ${
              budgetUsed > 90 ? "bg-danger" : budgetUsed > 70 ? "bg-amber-500" : "bg-primary"
            }`}
          />
        </div>
        <div className="flex items-center gap-1 mt-2">
          {budgetUsed > 100 ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-danger" />
              <span className="text-xs text-danger font-medium">Budget exceeded by {formatCurrency(expense - MONTHLY_BUDGET)}!</span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">
              {formatCurrency(MONTHLY_BUDGET - expense)} remaining
            </span>
          )}
        </div>
      </motion.div>

      {/* Category Budgets */}
      {categoryBudgets.length > 0 && (
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase">Category Budgets</h3>
            <span className="text-xs text-muted-foreground">
              {formatCurrency(totalSpent)} / {formatCurrency(totalBudget)}
            </span>
          </div>
          {categoryBudgets.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-4 border border-border/50"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{b.category}</span>
                  <button onClick={() => handleDeleteBudget(b.id)} className="p-1">
                    <X className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
                <span className={cn("text-xs font-medium", b.percentage > 90 ? "text-danger" : b.percentage > 70 ? "text-amber-500" : "text-primary")}>
                  {b.percentage}%
                </span>
              </div>
              <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${b.percentage}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                  className={`h-full rounded-full ${
                    b.percentage > 90 ? "bg-danger" : b.percentage > 70 ? "bg-amber-500" : "bg-primary"
                  }`}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[10px] text-muted-foreground">{formatCurrency(b.spent)} spent</span>
                <span className="text-[10px] text-muted-foreground">{formatCurrency(b.remaining)} left</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* No budgets */}
      {categoryBudgets.length === 0 && !showAdd && (
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-full bg-card flex items-center justify-center mx-auto mb-4">
            <PiggyBank className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">No budgets set</p>
          <p className="text-xs text-muted-foreground mt-1">Add category budgets to track spending</p>
        </div>
      )}

      {/* Add Budget Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-background rounded-3xl p-6 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold mb-4">Add Category Budget</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none"
                  >
                    <option value="">Select category</option>
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Budget Amount</label>
                  <input
                    type="number" placeholder="0"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm font-medium outline-none focus:border-primary"
                  />
                </div>
                <button
                  onClick={handleAddBudget}
                  disabled={!newCategory || !newAmount}
                  className="w-full h-12 rounded-2xl bg-primary text-white font-semibold text-sm disabled:opacity-50"
                >
                  Add Budget
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}