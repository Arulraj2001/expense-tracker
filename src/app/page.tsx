"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  CircleDollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  UtensilsCrossed,
  ShoppingCart,
  Fuel,
  Home,
  Zap,
  Plane,
  Clapperboard,
  MoreHorizontal,
} from "lucide-react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { getTransactions } from "@/lib/storage";
import { formatCurrency, getGreeting, getMonthName, getIncomeThisMonth, getExpenseThisMonth, getTodaySpending, getThisWeekSpending, getTodayIncome, getIncomeThisYear, getExpenseThisYear, getAccountBalance, getTopCategories, getSavingsPercentage } from "@/lib/utils";
import { Transaction } from "@/lib/types";
import { MONTHLY_BUDGET, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import StatCard from "@/components/StatCard";
import TransactionCard from "@/components/TransactionCard";

const iconMap: Record<string, any> = {
  UtensilsCrossed, ShoppingCart, Fuel, Home, Zap, Plane, Clapperboard, MoreHorizontal,
  TrendingUp, TrendingDown, Wallet, PiggyBank, CircleDollarSign,
};

const categoryColors = [
  "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
  "#06b6d4", "#d946ef", "#eab308", "#64748b",
];

export default function HomePage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTransactions(getTransactions());
    setMounted(true);
  }, []);

  const income = getIncomeThisMonth(transactions);
  const expense = getExpenseThisMonth(transactions);
  const savings = income - expense;
  const todaySpending = getTodaySpending(transactions);
  const weekSpending = getThisWeekSpending(transactions);
  const budgetUsed = (expense / MONTHLY_BUDGET) * 100;
  const recentTransactions = transactions.slice(0, 10);

  // Expense breakdown for pie chart
  const expenseByCategory = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc: Record<string, number>, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.entries(expenseByCategory)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const totalExpensePie = pieData.reduce((s, d) => s + d.value, 0);

  if (!mounted) return null;

  return (
    <div className="space-y-6 pb-4">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <p className="text-sm text-muted-foreground">{getGreeting()} 👋</p>
          <h1 className="text-2xl font-bold mt-0.5">Pocket Ledger</h1>
        </div>
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
          U
        </div>
      </motion.div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-primary to-primary-dark rounded-3xl p-6 text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
        <p className="text-white/80 text-sm font-medium">Current Balance</p>
        <p className="text-3xl font-bold mt-1">{formatCurrency(income - expense)}</p>
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-white/70">Income</p>
              <p className="text-sm font-semibold">{formatCurrency(income)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-white/70">Expense</p>
              <p className="text-sm font-semibold">{formatCurrency(expense)}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Income This Month"
          value={formatCurrency(income)}
          icon={<TrendingUp className="w-4 h-4" />}
          color="green"
          index={0}
        />
        <StatCard
          title="Expense This Month"
          value={formatCurrency(expense)}
          icon={<TrendingDown className="w-4 h-4" />}
          color="red"
          index={1}
        />
        <StatCard
          title="Savings"
          value={formatCurrency(savings)}
          icon={<PiggyBank className="w-4 h-4" />}
          color={savings >= 0 ? "green" : "red"}
          index={2}
        />
        <StatCard
          title="Budget Left"
          value={formatCurrency(Math.max(0, MONTHLY_BUDGET - expense))}
          icon={<CircleDollarSign className="w-4 h-4" />}
          color="amber"
          index={3}
        />
      </div>

      {/* Quick Add Buttons */}
      <div className="flex gap-3">
        <Link
          href="/add?type=expense"
          className="flex-1 flex items-center justify-center gap-2 bg-danger text-white rounded-2xl py-3.5 font-semibold text-sm active:scale-[0.98] transition-transform"
        >
          <Plus className="w-5 h-5" />
          Add Expense
        </Link>
        <Link
          href="/add?type=income"
          className="flex-1 flex items-center justify-center gap-2 bg-primary text-white rounded-2xl py-3.5 font-semibold text-sm active:scale-[0.98] transition-transform"
        >
          <Plus className="w-5 h-5" />
          Add Income
        </Link>
      </div>

      {/* Monthly Budget Progress */}
      <div className="bg-card rounded-2xl p-5 border border-border/50">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Monthly Budget</h3>
          <span className="text-xs text-muted-foreground">
            {formatCurrency(expense)} / {formatCurrency(MONTHLY_BUDGET)}
          </span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(budgetUsed, 100)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full rounded-full ${
              budgetUsed > 90
                ? "bg-danger"
                : budgetUsed > 70
                ? "bg-amber-500"
                : "bg-primary"
            }`}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {budgetUsed > 100
            ? "Budget exceeded! 🚨"
            : `${Math.round(budgetUsed)}% of budget used this ${getMonthName()}`}
        </p>
      </div>

      {/* Daily & Weekly Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <p className="text-xs text-muted-foreground">Today's Spending</p>
          <p className="text-lg font-bold text-danger mt-1">{formatCurrency(todaySpending)}</p>
        </div>
        <div className="bg-card rounded-2xl p-4 border border-border/50">
          <p className="text-xs text-muted-foreground">This Week</p>
          <p className="text-lg font-bold text-danger mt-1">{formatCurrency(weekSpending)}</p>
        </div>
      </div>

      {/* Expense Breakdown Pie Chart */}
      {pieData.length > 0 && (
        <div className="bg-card rounded-2xl p-5 border border-border/50">
          <h3 className="font-semibold text-sm mb-4">Expense Breakdown</h3>
          <div className="flex items-center gap-4">
            <div className="w-36 h-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={categoryColors[i % categoryColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                      fontSize: "12px",
                    }}
                    formatter={(value: any) => formatCurrency(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2">
              {pieData.slice(0, 4).map((item, i) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: categoryColors[i % categoryColors.length] }}
                    />
                    <span className="text-xs text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="text-xs font-medium">
                    {Math.round((item.value / totalExpensePie) * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Recent Transactions</h3>
          {transactions.length > 10 && (
            <Link
              href="/transactions"
              className="text-xs text-primary font-medium"
            >
              See All
            </Link>
          )}
        </div>
        <div className="space-y-2">
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8">
              <Wallet className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No transactions yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Tap the + button to add your first transaction
              </p>
            </div>
          ) : (
            recentTransactions.map((t) => (
              <TransactionCard key={t.id} transaction={t} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}