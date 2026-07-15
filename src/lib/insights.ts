import { Transaction, SmartInsight, FinancialHealth } from "./types";
import { getIncomeThisMonth, getExpenseThisMonth, getIncomeThisYear, getExpenseThisYear, getMonthlyData, formatCurrency } from "./utils";

export function generateSmartInsights(transactions: Transaction[]): SmartInsight[] {
  const insights: SmartInsight[] = [];
  const monthly = getMonthlyData(transactions);
  const currentMonth = new Date().getMonth();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;

  const currIncome = monthly[currentMonth]?.income || 0;
  const lastIncome = monthly[lastMonth]?.income || 0;
  const currExpense = monthly[currentMonth]?.expense || 0;
  const lastExpense = monthly[lastMonth]?.expense || 0;

  // Food spending comparison
  const foodThisMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === "expense" && t.category === "Food" && d.getMonth() === currentMonth;
  }).reduce((s, t) => s + t.amount, 0);
  const foodLastMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === "expense" && t.category === "Food" && d.getMonth() === lastMonth;
  }).reduce((s, t) => s + t.amount, 0);

  if (foodLastMonth > 0 && foodThisMonth > foodLastMonth) {
    const pct = Math.round(((foodThisMonth - foodLastMonth) / foodLastMonth) * 100);
    insights.push({ id: "1", type: "negative", message: `You spent ${pct}% more on food this month.`, icon: "UtensilsCrossed" });
  } else if (foodLastMonth > 0 && foodThisMonth < foodLastMonth) {
    const pct = Math.round(((foodLastMonth - foodThisMonth) / foodLastMonth) * 100);
    insights.push({ id: "2", type: "positive", message: `Great! You spent ${pct}% less on food this month.`, icon: "UtensilsCrossed" });
  }

  // Savings comparison
  const currSavings = currIncome - currExpense;
  const lastSavings = lastIncome - lastExpense;
  if (currSavings > lastSavings && lastSavings > 0) {
    const diff = currSavings - lastSavings;
    insights.push({ id: "3", type: "positive", message: `You saved ${formatCurrency(diff)} more than last month.`, icon: "TrendingUp" });
  } else if (currSavings < lastSavings && currSavings > 0) {
    const diff = lastSavings - currSavings;
    insights.push({ id: "4", type: "negative", message: `You saved ${formatCurrency(diff)} less than last month.`, icon: "TrendingDown" });
  }

  // Entertainment
  const entThisMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === "expense" && t.category === "Entertainment" && d.getMonth() === currentMonth;
  }).reduce((s, t) => s + t.amount, 0);
  const entLastMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === "expense" && t.category === "Entertainment" && d.getMonth() === lastMonth;
  }).reduce((s, t) => s + t.amount, 0);

  if (entLastMonth > 0 && entThisMonth < entLastMonth) {
    insights.push({ id: "5", type: "positive", message: "Entertainment spending decreased. Keep it up!", icon: "Clapperboard" });
  } else if (entThisMonth > entLastMonth && entLastMonth > 0) {
    insights.push({ id: "6", type: "neutral", message: "Entertainment spending increased this month.", icon: "Clapperboard" });
  }

  // Income trend
  if (currIncome > lastIncome && lastIncome > 0) {
    insights.push({ id: "7", type: "positive", message: "Your income is growing! Great progress!", icon: "TrendingUp" });
  } else if (currIncome < lastIncome) {
    insights.push({ id: "8", type: "negative", message: "Income decreased this month. Consider reviewing your sources.", icon: "TrendingDown" });
  }

  // High expense warning
  if (currExpense > currIncome && currIncome > 0) {
    insights.push({ id: "9", type: "negative", message: "Expenses exceed income! Time to review your spending.", icon: "AlertTriangle" });
  }

  // Good savings rate
  const savingsRate = currIncome > 0 ? (currSavings / currIncome) * 100 : 0;
  if (savingsRate >= 20) {
    insights.push({ id: "10", type: "positive", message: `Excellent savings rate of ${Math.round(savingsRate)}%!`, icon: "Award" });
  } else if (savingsRate >= 10) {
    insights.push({ id: "11", type: "positive", message: `Good savings rate of ${Math.round(savingsRate)}%. Aim for 20%!`, icon: "ThumbsUp" });
  }

  // Shopping trend
  const shopThisMonth = transactions.filter(t => {
    const d = new Date(t.date);
    return t.type === "expense" && t.category === "Shopping" && d.getMonth() === currentMonth;
  }).reduce((s, t) => s + t.amount, 0);

  if (shopThisMonth > 5000) {
    insights.push({ id: "12", type: "neutral", message: `Shopping expenses are ${formatCurrency(shopThisMonth)} this month.`, icon: "ShoppingBag" });
  }

  // No insights
  if (insights.length === 0) {
    insights.push({ id: "13", type: "neutral", message: "Add more transactions to get personalized insights.", icon: "Lightbulb" });
  }

  return insights.slice(0, 6);
}

export function calculateFinancialHealth(transactions: Transaction[]): FinancialHealth {
  const monthly = getMonthlyData(transactions);
  const currentMonth = new Date().getMonth();
  const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevMonth = lastMonth === 0 ? 11 : lastMonth - 1;

  const currIncome = monthly[currentMonth]?.income || 0;
  const lastIncome = monthly[lastMonth]?.income || 0;
  const prevIncome = monthly[prevMonth]?.income || 0;
  const currExpense = monthly[currentMonth]?.expense || 0;
  const lastExpense = monthly[lastMonth]?.expense || 0;
  const currSavings = currIncome - currExpense;
  const lastSavings = lastIncome - lastExpense;

  // Score calculation
  let score = 50;
  if (currSavings > 0) score += 15;
  if (currSavings > currIncome * 0.2) score += 10;
  if (currIncome > lastIncome) score += 10;
  if (currExpense < lastExpense) score += 10;
  if (currIncome > 0 && currExpense < currIncome) score += 5;
  if (transactions.length > 0) score += 5; // Active user

  const incomeTrend = currIncome > lastIncome ? "up" : currIncome < lastIncome ? "down" : "stable";
  const expenseTrend = currExpense < lastExpense ? "down" : currExpense > lastExpense ? "up" : "stable";
  const savingsTrend = currSavings > lastSavings ? "up" : currSavings < lastSavings ? "down" : "stable";

  return {
    score: Math.min(100, Math.max(0, score)),
    incomeTrend,
    expenseTrend,
    savingsTrend,
  };
}