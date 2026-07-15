export const INCOME_CATEGORIES = [
  { name: "Salary", icon: "Briefcase" },
  { name: "Business", icon: "Building2" },
  { name: "Freelance", icon: "Laptop" },
  { name: "Interest", icon: "Percent" },
  { name: "Refund", icon: "Undo2" },
  { name: "Gift", icon: "Gift" },
  { name: "Rental", icon: "Home" },
  { name: "Investment Return", icon: "TrendingUp" },
  { name: "Other", icon: "MoreHorizontal" },
];

export const EXPENSE_CATEGORIES = [
  { name: "Food", icon: "UtensilsCrossed" },
  { name: "Groceries", icon: "ShoppingCart" },
  { name: "Fuel", icon: "Fuel" },
  { name: "Rent", icon: "Building" },
  { name: "Electricity", icon: "Zap" },
  { name: "Water", icon: "Droplets" },
  { name: "Internet", icon: "Wifi" },
  { name: "Recharge", icon: "Smartphone" },
  { name: "Shopping", icon: "ShoppingBag" },
  { name: "Travel", icon: "Plane" },
  { name: "Medical", icon: "HeartPulse" },
  { name: "Education", icon: "BookOpen" },
  { name: "Entertainment", icon: "Clapperboard" },
  { name: "Insurance", icon: "Shield" },
  { name: "Tax", icon: "FileText" },
  { name: "Donation", icon: "HandHeart" },
  { name: "Investment", icon: "TrendingUp" },
  { name: "EMI", icon: "CreditCard" },
  { name: "Other", icon: "MoreHorizontal" },
];

export const PAYMENT_ACCOUNTS = [
  { name: "Cash", icon: "Wallet" },
  { name: "Bank", icon: "Landmark" },
  { name: "UPI", icon: "Smartphone" },
  { name: "Credit Card", icon: "CreditCard" },
  { name: "Debit Card", icon: "CreditCard" },
  { name: "Wallet", icon: "Wallet" },
];

export const PAYMENT_STATUSES = ["completed", "pending", "cancelled"] as const;

export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
];

export const MONTHLY_BUDGET = 50000;