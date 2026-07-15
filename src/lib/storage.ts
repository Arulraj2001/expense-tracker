import { Transaction, Account, Budget, RecurringTransaction, Reminder, Subscription, Loan, SavingGoal, Investment } from "./types";

const KEYS = {
  transactions: "pl_transactions",
  accounts: "pl_accounts",
  budgets: "pl_budgets",
  recurring: "pl_recurring",
  reminders: "pl_reminders",
  subscriptions: "pl_subscriptions",
  loans: "pl_loans",
  goals: "pl_goals",
  investments: "pl_investments",
  theme: "pl_theme",
  currency: "pl_currency",
  pin: "pl_pin",
};

// Generic helpers
function get<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
}

function set<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Transactions
export const getTransactions = (): Transaction[] => get(KEYS.transactions, []);
export const saveTransaction = (t: Transaction) => { const all = getTransactions(); all.unshift(t); set(KEYS.transactions, all); };
export const updateTransaction = (id: string, t: Transaction) => { const all = getTransactions(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = t; set(KEYS.transactions, all); } };
export const deleteTransaction = (id: string) => set(KEYS.transactions, getTransactions().filter(x => x.id !== id));

// Accounts
export function getAccounts(): Account[] {
  const d = get<Account[]>(KEYS.accounts, []);
  if (d.length > 0) return d;
  const defaults: Account[] = [
    { id: "cash", name: "Cash", type: "cash", icon: "Wallet", color: "#22c55e" },
    { id: "sbi", name: "SBI Bank", type: "bank", icon: "Landmark", color: "#3b82f6" },
    { id: "hdfc", name: "HDFC", type: "bank", icon: "Landmark", color: "#6366f1" },
    { id: "icici", name: "ICICI", type: "bank", icon: "Landmark", color: "#8b5cf6" },
    { id: "phonepe", name: "PhonePe", type: "upi", icon: "Smartphone", color: "#ec4899" },
    { id: "gpay", name: "Google Pay", type: "upi", icon: "Smartphone", color: "#f59e0b" },
    { id: "paytm", name: "Paytm Wallet", type: "wallet", icon: "Wallet", color: "#14b8a6" },
  ];
  set(KEYS.accounts, defaults);
  return defaults;
}
export const saveAccounts = (a: Account[]) => set(KEYS.accounts, a);
export const addAccount = (a: Account) => { const all = getAccounts(); all.push(a); set(KEYS.accounts, all); };
export const deleteAccount = (id: string) => set(KEYS.accounts, getAccounts().filter(a => a.id !== id));

// Budgets
export const getBudgets = (): Budget[] => get(KEYS.budgets, []);
export function saveBudget(b: Budget) { const all = getBudgets(); const i = all.findIndex(x => x.category === b.category && x.month === b.month && x.year === b.year); if (i !== -1) all[i] = b; else all.push(b); set(KEYS.budgets, all); }
export const deleteBudget = (id: string) => set(KEYS.budgets, getBudgets().filter(b => b.id !== id));

// Recurring
export const getRecurring = (): RecurringTransaction[] => get(KEYS.recurring, []);
export const saveRecurring = (r: RecurringTransaction) => { const all = getRecurring(); all.push(r); set(KEYS.recurring, all); };
export const updateRecurring = (id: string, r: RecurringTransaction) => { const all = getRecurring(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = r; set(KEYS.recurring, all); } };
export const deleteRecurring = (id: string) => set(KEYS.recurring, getRecurring().filter(r => r.id !== id));

// Reminders
export const getReminders = (): Reminder[] => get(KEYS.reminders, []);
export const saveReminder = (r: Reminder) => { const all = getReminders(); all.push(r); set(KEYS.reminders, all); };
export const updateReminder = (id: string, r: Reminder) => { const all = getReminders(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = r; set(KEYS.reminders, all); } };
export const deleteReminder = (id: string) => set(KEYS.reminders, getReminders().filter(r => r.id !== id));

// Subscriptions
export const getSubscriptions = (): Subscription[] => get(KEYS.subscriptions, []);
export const saveSubscription = (s: Subscription) => { const all = getSubscriptions(); all.push(s); set(KEYS.subscriptions, all); };
export const updateSubscription = (id: string, s: Subscription) => { const all = getSubscriptions(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = s; set(KEYS.subscriptions, all); } };
export const deleteSubscription = (id: string) => set(KEYS.subscriptions, getSubscriptions().filter(s => s.id !== id));

// Loans
export const getLoans = (): Loan[] => get(KEYS.loans, []);
export const saveLoan = (l: Loan) => { const all = getLoans(); all.push(l); set(KEYS.loans, all); };
export const updateLoan = (id: string, l: Loan) => { const all = getLoans(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = l; set(KEYS.loans, all); } };
export const deleteLoan = (id: string) => set(KEYS.loans, getLoans().filter(l => l.id !== id));

// Goals
export const getGoals = (): SavingGoal[] => get(KEYS.goals, []);
export const saveGoal = (g: SavingGoal) => { const all = getGoals(); all.push(g); set(KEYS.goals, all); };
export const updateGoal = (id: string, g: SavingGoal) => { const all = getGoals(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = g; set(KEYS.goals, all); } };
export const deleteGoal = (id: string) => set(KEYS.goals, getGoals().filter(g => g.id !== id));

// Investments
export const getInvestments = (): Investment[] => get(KEYS.investments, []);
export const saveInvestment = (inv: Investment) => { const all = getInvestments(); all.push(inv); set(KEYS.investments, all); };
export const updateInvestment = (id: string, inv: Investment) => { const all = getInvestments(); const i = all.findIndex(x => x.id === id); if (i !== -1) { all[i] = inv; set(KEYS.investments, all); } };
export const deleteInvestment = (id: string) => set(KEYS.investments, getInvestments().filter(i => i.id !== id));

// Theme & Currency
export const getTheme = (): "light" | "dark" => get<"light" | "dark">(KEYS.theme, "light");
export const setTheme = (t: "light" | "dark") => set(KEYS.theme, t);
export const getCurrency = (): string => get(KEYS.currency, "INR");
export const setCurrency = (c: string) => set(KEYS.currency, c);

// PIN
export const getPin = (): string => get(KEYS.pin, "");
export const setPin = (pin: string) => set(KEYS.pin, pin);

// Reset all data
export const resetAllData = () => { Object.values(KEYS).forEach(k => localStorage.removeItem(k)); };