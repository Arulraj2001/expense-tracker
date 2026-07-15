"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  DollarSign,
  CalendarDays,
  Wallet,
  CreditCard,
  Smartphone,
  Landmark,
  Award,
  Zap,
  Flame,
} from "lucide-react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { getTransactions, getBudgets } from "@/lib/storage";
import { Transaction } from "@/lib/types";
import {
  formatCurrency, cn, getMonthlyData, getYearlyData, getTopCategories,
  getDailySpending, getTopSpendingPerson, getTopIncomeSource, getPaymentMethodUsage,
  getIncomeThisMonth, getExpenseThisMonth, getIncomeThisYear, getExpenseThisYear,
  getTodayIncome, getTodaySpending, getLargestExpense, getLargestIncome,
  getAverageDailySpending, getAverageMonthlySpending, getMostUsedCategory,
  getMostUsedPaymentMethod, getHighestSpendingMonth, getHighestIncomeMonth,
  getSavingsPercentage, getCategoryBudgetStatus, getMonthName,
} from "@/lib/utils";
import { getAccounts } from "@/lib/storage";
import StatCard from "@/components/StatCard";

const categoryColors = [
  "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
  "#06b6d4", "#d946ef", "#eab308", "#64748b",
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ReportsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [view, setView] = useState<"dashboard" | "insights">("dashboard");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTransactions(getTransactions());
    setMounted(true);
  }, []);

  const monthlyData = getMonthlyData(transactions);
  const yearlyData = getYearlyData(transactions);
  const topCategories = getTopCategories(transactions, 6);
  const dailySpending = getDailySpending(transactions, 14);
  const topPeople = getTopSpendingPerson(transactions, 5);
  const topIncome = getTopIncomeSource(transactions, 5);
  const paymentMethods = getPaymentMethodUsage(transactions);
  const todayIncome = getTodayIncome(transactions);
  const todayExpense = getTodaySpending(transactions);
  const monthIncome = getIncomeThisMonth(transactions);
  const monthExpense = getExpenseThisMonth(transactions);
  const yearIncome = getIncomeThisYear(transactions);
  const yearExpense = getExpenseThisYear(transactions);
  const savings = monthIncome - monthExpense;
  const savingsPercent = getSavingsPercentage(transactions);
  const netBalance = transactions
    .filter((t) => t.type === "income" || t.type === "expense")
    .reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
  const largestExpense = getLargestExpense(transactions);
  const largestIncome = getLargestIncome(transactions);
  const avgDaily = getAverageDailySpending(transactions);
  const avgMonthly = getAverageMonthlySpending(transactions);
  const mostCat = getMostUsedCategory(transactions);
  const mostPay = getMostUsedPaymentMethod(transactions);
  const highSpendMonth = getHighestSpendingMonth(transactions);
  const highIncomeMonth = getHighestIncomeMonth(transactions);

  const paymentTotal = paymentMethods.reduce((s, p) => s + p.value, 0);

  if (!mounted) return null;

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Reports</h1>
        <div className="ml-auto flex gap-1 bg-card rounded-xl p-1 border border-border/50">
          <button
            onClick={() => setView("dashboard")}
            className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", view === "dashboard" ? "bg-primary text-white" : "text-muted-foreground")}
          >Dashboard</button>
          <button
            onClick={() => setView("insights")}
            className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all", view === "insights" ? "bg-primary text-white" : "text-muted-foreground")}
          >Insights</button>
        </div>
      </div>

      {view === "dashboard" ? (
        <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            <StatCard title="Today's Income" value={formatCurrency(todayIncome)} icon={<TrendingUp className="w-4 h-4" />} color="green" />
            <StatCard title="Today's Expense" value={formatCurrency(todayExpense)} icon={<TrendingDown className="w-4 h-4" />} color="red" />
            <StatCard title="Monthly Income" value={formatCurrency(monthIncome)} icon={<TrendingUp className="w-4 h-4" />} color="green" index={2} />
            <StatCard title="Monthly Expense" value={formatCurrency(monthExpense)} icon={<TrendingDown className="w-4 h-4" />} color="red" index={3} />
            <StatCard title="Yearly Income" value={formatCurrency(yearIncome)} icon={<TrendingUp className="w-4 h-4" />} color="green" index={4} />
            <StatCard title="Yearly Expense" value={formatCurrency(yearExpense)} icon={<TrendingDown className="w-4 h-4" />} color="red" index={5} />
            <StatCard title="Savings" value={formatCurrency(savings)} icon={<PiggyBank className="w-4 h-4" />} color={savings >= 0 ? "green" : "red"} index={6} />
            <StatCard title="Net Balance" value={formatCurrency(netBalance)} icon={<DollarSign className="w-4 h-4" />} color={netBalance >= 0 ? "green" : "red"} index={7} />
          </div>

          {/* Monthly Income vs Expense */}
          <div className="bg-card rounded-2xl p-5 border border-border/50">
            <h3 className="font-semibold text-sm mb-4">Monthly Income vs Expense</h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: "12px" }} formatter={(value: any) => formatCurrency(value)} />
                  <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={14} />
                  <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Yearly */}
          {yearlyData.length > 1 && (
            <div className="bg-card rounded-2xl p-5 border border-border/50">
              <h3 className="font-semibold text-sm mb-4">Yearly Income vs Expense</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearlyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="year" tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
                    <YAxis tick={{ fontSize: 10 }} stroke="var(--muted-foreground)" />
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: "12px" }} formatter={(value: any) => formatCurrency(value)} />
                    <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={20} />
                    <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Daily Spending Line Chart */}
          <div className="bg-card rounded-2xl p-5 border border-border/50">
            <h3 className="font-semibold text-sm mb-4">Daily Spending (14 days)</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySpending} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 9 }} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: "12px" }} formatter={(value: any) => formatCurrency(value)} />
                  <Area type="monotone" dataKey="amount" stroke="#ef4444" fill="url(#colorSpend)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Category Pie */}
          {topCategories.length > 0 && (
            <div className="bg-card rounded-2xl p-5 border border-border/50">
              <h3 className="font-semibold text-sm mb-4">Top Categories</h3>
              <div className="flex items-center gap-4">
                <div className="w-40 h-40 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={topCategories} cx="50%" cy="50%" innerRadius={35} outerRadius={65} paddingAngle={3} dataKey="value">
                        {topCategories.map((_, i) => (
                          <Cell key={i} fill={categoryColors[i % categoryColors.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 space-y-2">
                  {topCategories.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: categoryColors[i % categoryColors.length] }} />
                        <span className="text-xs text-muted-foreground">{item.name}</span>
                      </div>
                      <span className="text-xs font-medium">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Top Spending Person */}
          {topPeople.length > 0 && (
            <div className="bg-card rounded-2xl p-5 border border-border/50">
              <h3 className="font-semibold text-sm mb-4">Top Spending Person</h3>
              <div className="space-y-3">
                {topPeople.map((p, i) => (
                  <div key={p.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-50 dark:bg-red-950/30 text-danger flex items-center justify-center text-xs font-bold">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{p.name}</span>
                    </div>
                    <span className="text-sm font-medium text-danger">{formatCurrency(p.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Income Source */}
          {topIncome.length > 0 && (
            <div className="bg-card rounded-2xl p-5 border border-border/50">
              <h3 className="font-semibold text-sm mb-4">Top Income Source</h3>
              <div className="space-y-3">
                {topIncome.map((p, i) => (
                  <div key={p.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-accent text-primary flex items-center justify-center text-xs font-bold">
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{p.name}</span>
                    </div>
                    <span className="text-sm font-medium text-primary">{formatCurrency(p.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Method Usage */}
          {paymentMethods.length > 0 && (
            <div className="bg-card rounded-2xl p-5 border border-border/50">
              <h3 className="font-semibold text-sm mb-4">Payment Method Usage</h3>
              <div className="space-y-3">
                {paymentMethods.map((p) => {
                  const percent = Math.round((p.value / paymentTotal) * 100);
                  return (
                    <div key={p.name}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {p.name.includes("Cash") ? <Wallet className="w-3.5 h-3.5 text-muted-foreground" /> :
                           p.name.includes("UPI") || p.name.includes("PhonePe") || p.name.includes("Pay") ? <Smartphone className="w-3.5 h-3.5 text-muted-foreground" /> :
                           p.name.includes("Card") || p.name.includes("Credit") || p.name.includes("Debit") ? <CreditCard className="w-3.5 h-3.5 text-muted-foreground" /> :
                           <Landmark className="w-3.5 h-3.5 text-muted-foreground" />}
                          <span className="text-xs text-muted-foreground">{p.name}</span>
                        </div>
                        <span className="text-xs font-medium">{percent}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 1 }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {transactions.length === 0 && (
            <div className="text-center py-16">
              <CalendarDays className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No data to report</p>
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div key="insights" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-4 h-4 text-danger" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Largest Expense</span>
              </div>
              {largestExpense ? (
                <>
                  <p className="text-lg font-bold text-danger">{formatCurrency(largestExpense.amount)}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{largestExpense.purpose} • {largestExpense.category}</p>
                </>
              ) : <p className="text-sm text-muted-foreground">N/A</p>}
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Award className="w-4 h-4 text-primary" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Largest Income</span>
              </div>
              {largestIncome ? (
                <>
                  <p className="text-lg font-bold text-primary">{formatCurrency(largestIncome.amount)}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{largestIncome.purpose} • {largestIncome.category}</p>
                </>
              ) : <p className="text-sm text-muted-foreground">N/A</p>}
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-blue-500" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Avg Daily</span>
              </div>
              <p className="text-lg font-bold text-blue-500">{formatCurrency(avgDaily)}</p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4 text-amber-500" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Avg Monthly</span>
              </div>
              <p className="text-lg font-bold text-amber-500">{formatCurrency(avgMonthly)}</p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-purple-500" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Most Category</span>
              </div>
              <p className="text-base font-bold text-purple-500">{mostCat}</p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-4 h-4 text-pink-500" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Most Payment</span>
              </div>
              <p className="text-base font-bold text-pink-500">{mostPay}</p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50 col-span-2">
              <div className="flex items-center gap-2 mb-2">
                <TrendingDown className="w-4 h-4 text-danger" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Highest Spending Month</span>
              </div>
              <p className="text-lg font-bold text-danger">{highSpendMonth}</p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50 col-span-2">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Highest Income Month</span>
              </div>
              <p className="text-lg font-bold text-primary">{highIncomeMonth}</p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border/50 col-span-2">
              <div className="flex items-center gap-2 mb-2">
                <PiggyBank className="w-4 h-4 text-cyan-500" />
                <span className="text-[10px] text-muted-foreground font-medium uppercase">Savings Percentage</span>
              </div>
              <div className="flex items-end gap-3">
                <p className={cn("text-3xl font-bold", savingsPercent >= 20 ? "text-primary" : savingsPercent >= 0 ? "text-amber-500" : "text-danger")}>
                  {savingsPercent}%
                </p>
                <p className="text-xs text-muted-foreground mb-1">
                  {savingsPercent >= 20 ? "Excellent! 🎉" : savingsPercent >= 0 ? "Good 👍" : "Overspending ⚠️"}
                </p>
              </div>
            </div>
          </div>

          {transactions.length === 0 && (
            <div className="text-center py-16">
              <CalendarDays className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No data for insights</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}