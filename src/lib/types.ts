export type Transaction = {
  id: string;
  type: "income" | "expense" | "transfer";
  amount: number;
  date: string;
  category: string;
  purpose: string;
  paidTo: string;
  account: string;
  toAccount?: string;
  status: "completed" | "pending" | "cancelled";
  reference?: string;
  notes?: string;
};

export type RecurringTransaction = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  purpose: string;
  paidTo: string;
  account: string;
  frequency: "daily" | "weekly" | "monthly" | "yearly";
  startDate: string;
  endDate?: string;
  dayOfMonth?: number;
  dayOfWeek?: number;
  status: "active" | "paused" | "ended";
  notes?: string;
};

export type Reminder = {
  id: string;
  title: string;
  type: "electricity" | "internet" | "rent" | "emi" | "insurance" | "custom";
  amount: number;
  dueDate: string;
  frequency: "monthly" | "quarterly" | "yearly" | "once";
  paid: boolean;
  notes?: string;
};

export type Subscription = {
  id: string;
  name: string;
  plan: string;
  monthlyCost: number;
  yearlyCost: number;
  renewalDate: string;
  category: "netflix" | "spotify" | "prime" | "youtube" | "custom";
  status: "active" | "cancelled" | "expired";
  notes?: string;
};

export type Loan = {
  id: string;
  person: string;
  type: "borrowed" | "lent";
  amount: number;
  remainingAmount: number;
  dueDate: string;
  status: "paid" | "pending" | "overdue";
  notes?: string;
  history: LoanPayment[];
};

export type LoanPayment = {
  id: string;
  amount: number;
  date: string;
  notes?: string;
};

export type SavingGoal = {
  id: string;
  name: string;
  icon: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: "emergency" | "bike" | "car" | "laptop" | "house" | "vacation" | "custom";
  color: string;
  notes?: string;
};

export type Investment = {
  id: string;
  name: string;
  type: "mutual_funds" | "stocks" | "fd" | "rd" | "gold" | "crypto" | "ppf" | "epf" | "custom";
  amount: number;
  currentValue: number;
  returns: number;
  purchaseDate: string;
  notes?: string;
};

export type Account = {
  id: string;
  name: string;
  type: "cash" | "bank" | "upi" | "wallet";
  icon: string;
  color: string;
};

export type Budget = {
  id: string;
  category: string;
  amount: number;
  month: number;
  year: number;
};

export type SmartInsight = {
  id: string;
  type: "positive" | "negative" | "neutral";
  message: string;
  icon: string;
};

export type FinancialHealth = {
  score: number;
  incomeTrend: "up" | "down" | "stable";
  expenseTrend: "up" | "down" | "stable";
  savingsTrend: "up" | "down" | "stable";
};