import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Transaction } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateShort(date: string): string {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export function getMonthName(m?: number): string {
  const date = new Date();
  if (m !== undefined) date.setMonth(m);
  return date.toLocaleDateString("en-IN", { month: "long" });
}

export function isToday(date: string): boolean {
  return new Date(date).toDateString() === new Date().toDateString();
}

export function isYesterday(date: string): boolean {
  const d = new Date(date);
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return d.toDateString() === y.toDateString();
}

export function isThisWeek(date: string): boolean {
  const d = new Date(date);
  const t = new Date();
  const weekStart = new Date(t);
  weekStart.setDate(t.getDate() - t.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  return d >= weekStart && d <= weekEnd;
}

export function isLastWeek(date: string): boolean {
  const d = new Date(date);
  const t = new Date();
  const lastWeekStart = new Date(t);
  lastWeekStart.setDate(t.getDate() - t.getDay() - 7);
  const lastWeekEnd = new Date(lastWeekStart);
  lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
  return d >= lastWeekStart && d <= lastWeekEnd;
}

export function isThisMonth(date: string): boolean {
  const d = new Date(date);
  const t = new Date();
  return d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
}

export function isLastMonth(date: string): boolean {
  const d = new Date(date);
  const t = new Date();
  const lastMonth = t.getMonth() === 0 ? 11 : t.getMonth() - 1;
  const lastYear = t.getMonth() === 0 ? t.getFullYear() - 1 : t.getFullYear();
  return d.getMonth() === lastMonth && d.getFullYear() === lastYear;
}

export function isThisYear(date: string): boolean {
  return new Date(date).getFullYear() === new Date().getFullYear();
}

export function getTodaySpending(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "expense" && isToday(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getTodayIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "income" && isToday(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getThisWeekSpending(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "expense" && isThisWeek(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getIncomeThisMonth(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "income" && isThisMonth(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getExpenseThisMonth(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "expense" && isThisMonth(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getIncomeThisYear(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "income" && isThisYear(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getExpenseThisYear(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === "expense" && isThisYear(t.date))
    .reduce((sum, t) => sum + t.amount, 0);
}

export function getAccountBalance(transactions: Transaction[], accountId: string): number {
  return transactions
    .filter((t) => t.account === accountId || t.toAccount === accountId)
    .reduce((sum, t) => {
      if (t.type === "income" && t.account === accountId) return sum + t.amount;
      if (t.type === "expense" && t.account === accountId) return sum - t.amount;
      if (t.type === "transfer") {
        if (t.account === accountId) return sum - t.amount;
        if (t.toAccount === accountId) return sum + t.amount;
      }
      return sum;
    }, 0);
}

export function getAccountStats(transactions: Transaction[], accountId: string) {
  const accountTxs = transactions.filter(
    (t) => t.account === accountId || t.toAccount === accountId
  );
  return {
    balance: getAccountBalance(transactions, accountId),
    income: accountTxs.filter((t) => t.type === "income" && t.account === accountId)
      .reduce((s, t) => s + t.amount, 0),
    expense: accountTxs.filter((t) => t.type === "expense" && t.account === accountId)
      .reduce((s, t) => s + t.amount, 0),
    count: accountTxs.length,
  };
}

export function getLargestExpense(transactions: Transaction[]): Transaction | null {
  const expenses = transactions.filter((t) => t.type === "expense");
  if (expenses.length === 0) return null;
  return expenses.reduce((max, t) => (t.amount > max.amount ? t : max));
}

export function getLargestIncome(transactions: Transaction[]): Transaction | null {
  const incomes = transactions.filter((t) => t.type === "income");
  if (incomes.length === 0) return null;
  return incomes.reduce((max, t) => (t.amount > max.amount ? t : max));
}

export function getAverageDailySpending(transactions: Transaction[]): number {
  const expenses = transactions.filter((t) => t.type === "expense");
  if (expenses.length === 0) return 0;
  const total = expenses.reduce((s, t) => s + t.amount, 0);
  const days = Math.max(1, Math.ceil((Date.now() - new Date(Math.min(...expenses.map((t) => new Date(t.date).getTime()))).getTime()) / 86400000));
  return Math.round(total / days);
}

export function getAverageMonthlySpending(transactions: Transaction[]): number {
  const expenses = transactions.filter((t) => t.type === "expense");
  if (expenses.length === 0) return 0;
  const total = expenses.reduce((s, t) => s + t.amount, 0);
  const months = Math.max(1, new Set(expenses.map((t) => `${new Date(t.date).getMonth()}-${new Date(t.date).getFullYear()}`)).size);
  return Math.round(total / months);
}

export function getMostUsedCategory(transactions: Transaction[]): string {
  const cats = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc: Record<string, number>, t) => {
      acc[t.category] = (acc[t.category] || 0) + 1;
      return acc;
    }, {});
  return Object.entries(cats).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
}

export function getMostUsedPaymentMethod(transactions: Transaction[]): string {
  const methods = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc: Record<string, number>, t) => {
      acc[t.account] = (acc[t.account] || 0) + 1;
      return acc;
    }, {});
  return Object.entries(methods).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
}

export function getHighestSpendingMonth(transactions: Transaction[]): string {
  const monthly = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc: Record<string, number>, t) => {
      const key = `${getMonthName(new Date(t.date).getMonth())} ${new Date(t.date).getFullYear()}`;
      acc[key] = (acc[key] || 0) + t.amount;
      return acc;
    }, {});
  return Object.entries(monthly).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
}

export function getHighestIncomeMonth(transactions: Transaction[]): string {
  const monthly = transactions
    .filter((t) => t.type === "income")
    .reduce((acc: Record<string, number>, t) => {
      const key = `${getMonthName(new Date(t.date).getMonth())} ${new Date(t.date).getFullYear()}`;
      acc[key] = (acc[key] || 0) + t.amount;
      return acc;
    }, {});
  return Object.entries(monthly).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
}

export function getSavingsPercentage(transactions: Transaction[]): number {
  const income = getIncomeThisMonth(transactions);
  const expense = getExpenseThisMonth(transactions);
  if (income === 0) return 0;
  return Math.round(((income - expense) / income) * 100);
}

export function getTopCategories(transactions: Transaction[], limit = 5) {
  const cats = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc: Record<string, number>, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
  return Object.entries(cats)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function getTopSpendingPerson(transactions: Transaction[], limit = 5) {
  const people = transactions
    .filter((t) => t.type === "expense" && t.paidTo)
    .reduce((acc: Record<string, number>, t) => {
      acc[t.paidTo] = (acc[t.paidTo] || 0) + t.amount;
      return acc;
    }, {});
  return Object.entries(people)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function getTopIncomeSource(transactions: Transaction[], limit = 5) {
  const sources = transactions
    .filter((t) => t.type === "income" && t.paidTo)
    .reduce((acc: Record<string, number>, t) => {
      acc[t.paidTo] = (acc[t.paidTo] || 0) + t.amount;
      return acc;
    }, {});
  return Object.entries(sources)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function getPaymentMethodUsage(transactions: Transaction[]) {
  const methods = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc: Record<string, number>, t) => {
      acc[t.account] = (acc[t.account] || 0) + t.amount;
      return acc;
    }, {});
  return Object.entries(methods)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getDailySpending(transactions: Transaction[], days = 30) {
  const data: { date: string; amount: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const amount = transactions
      .filter((t) => t.type === "expense" && t.date === dateStr)
      .reduce((s, t) => s + t.amount, 0);
    data.push({
      date: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      amount,
    });
  }
  return data;
}

export function getMonthlyData(transactions: Transaction[], year?: number) {
  const y = year || new Date().getFullYear();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months.map((month, i) => {
    const monthTxs = transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === i && d.getFullYear() === y;
    });
    return {
      month,
      income: monthTxs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
      expense: monthTxs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    };
  });
}

export function getYearlyData(transactions: Transaction[]) {
  const years = [...new Set(transactions.map((t) => new Date(t.date).getFullYear()))].sort();
  return years.map((year) => {
    const yearTxs = transactions.filter((t) => new Date(t.date).getFullYear() === year);
    return {
      year: String(year),
      income: yearTxs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
      expense: yearTxs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    };
  });
}

export function getCategoryBudgetStatus(transactions: Transaction[], budgets: { category: string; amount: number }[]) {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  return budgets.map((b) => {
    const spent = transactions
      .filter((t) => {
        const d = new Date(t.date);
        return t.type === "expense" && t.category === b.category && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((s, t) => s + t.amount, 0);
    return {
      category: b.category,
      budget: b.amount,
      spent,
      remaining: Math.max(0, b.amount - spent),
      percentage: Math.min(100, Math.round((spent / b.amount) * 100)),
    };
  });
}

export function getTransactionsForDate(transactions: Transaction[], date: string) {
  return transactions.filter((t) => t.date === date);
}

export function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}