"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Check,
  IndianRupee,
  CalendarDays,
  FileText,
  User,
  Smartphone,
  CreditCard,
  Wallet,
  Landmark,
  CheckCircle2,
  Clock,
  XCircle,
  Hash,
  StickyNote,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { saveTransaction } from "@/lib/storage";
import { formatCurrency, cn } from "@/lib/utils";
import { Transaction } from "@/lib/types";
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  PAYMENT_ACCOUNTS,
  PAYMENT_STATUSES,
} from "@/lib/constants";
import Link from "next/link";

const formSchema = z.object({
  amount: z.string().min(1, "Amount is required").refine((v) => !isNaN(Number(v)) && Number(v) > 0, "Enter a valid amount"),
  date: z.string().min(1, "Date is required"),
  category: z.string().min(1, "Category is required"),
  purpose: z.string().min(1, "Purpose is required"),
  paidTo: z.string().optional(),
  account: z.string().min(1, "Payment account is required"),
  status: z.string().min(1, "Status is required"),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

const accountIcons: Record<string, any> = {
  Cash: Wallet,
  Bank: Landmark,
  UPI: Smartphone,
  "Credit Card": CreditCard,
  "Debit Card": CreditCard,
  Wallet,
};

const statusIcons: Record<string, any> = {
  completed: CheckCircle2,
  pending: Clock,
  cancelled: XCircle,
};

const statusColors: Record<string, string> = {
  completed: "text-green-600 bg-green-50 dark:bg-green-950/30 dark:text-green-400",
  pending: "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30 dark:text-yellow-400",
  cancelled: "text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400",
};

export default function AddPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">Loading...</div>}>
      <AddTransactionForm />
    </Suspense>
  );
}

function AddTransactionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialType = searchParams.get("type") || "expense";
  const [type, setType] = useState<"income" | "expense">(initialType as "income" | "expense");
  const [showSuccess, setShowSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
      status: "completed",
      account: "Cash",
    },
  });

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const selectedCategory = watch("category");
  const selectedAccount = watch("account");
  const selectedStatus = watch("status");

  const onSubmit = async (data: FormData) => {
    const transaction: Transaction = {
      id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15),
      type,
      amount: Number(data.amount),
      date: data.date,
      category: data.category,
      purpose: data.purpose,
      paidTo: data.paidTo || "",
      account: data.account,
      status: data.status as "completed" | "pending" | "cancelled",
      reference: data.reference || "",
      notes: data.notes || "",
    };

    saveTransaction(transaction);
    setShowSuccess(true);
    setTimeout(() => {
      router.push("/");
    }, 1500);
  };

  if (!mounted) return null;

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Add Transaction</h1>
      </div>

      <AnimatePresence mode="wait">
        {showSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5 }}
              className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mb-4"
            >
              <Check className="w-10 h-10 text-white" />
            </motion.div>
            <h2 className="text-xl font-bold mb-1">Transaction Added!</h2>
            <p className="text-sm text-muted-foreground">
              {type === "income" ? "Income" : "Expense"} of {formatCurrency(Number(watch("amount")) || 0)} recorded
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            {/* Type Tabs */}
            <div className="flex bg-card rounded-2xl p-1 border border-border/50">
              <button
                type="button"
                onClick={() => { setType("expense"); setValue("category", ""); }}
                className={cn(
                  "flex-1 py-3 rounded-xl text-sm font-semibold transition-all",
                  type === "expense" ? "bg-danger text-white shadow-sm" : "text-muted-foreground"
                )}
              >Expense</button>
              <button
                type="button"
                onClick={() => { setType("income"); setValue("category", ""); }}
                className={cn(
                  "flex-1 py-3 rounded-xl text-sm font-semibold transition-all",
                  type === "income" ? "bg-primary text-white shadow-sm" : "text-muted-foreground"
                )}
              >Income</button>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Amount *</label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="number" placeholder="0" {...register("amount")}
                  className="w-full h-14 bg-card border border-border/50 rounded-2xl pl-12 pr-4 text-xl font-bold outline-none focus:border-primary transition-colors"
                />
              </div>
              {errors.amount && <p className="text-xs text-danger mt-1">{errors.amount.message}</p>}
            </div>

            {/* Date */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Transaction Date *</label>
              <div className="relative">
                <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="date" {...register("date")}
                  className="w-full h-14 bg-card border border-border/50 rounded-2xl pl-12 pr-4 text-sm font-medium outline-none focus:border-primary transition-colors"
                />
              </div>
              {errors.date && <p className="text-xs text-danger mt-1">{errors.date.message}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Category *</label>
              <div className="grid grid-cols-4 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.name} type="button"
                    onClick={() => setValue("category", cat.name, { shouldValidate: true })}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all",
                      selectedCategory === cat.name
                        ? type === "income" ? "border-primary bg-accent text-primary" : "border-danger bg-red-50 dark:bg-red-950/30 text-danger"
                        : "border-border/50 bg-card text-muted-foreground"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-xl flex items-center justify-center",
                      selectedCategory === cat.name ? (type === "income" ? "bg-primary text-white" : "bg-danger text-white") : "bg-muted"
                    )}>
                      <span className="text-xs">{cat.name.charAt(0)}</span>
                    </div>
                    <span className="text-[10px] font-medium text-center leading-tight">{cat.name}</span>
                  </button>
                ))}
              </div>
              {errors.category && <p className="text-xs text-danger mt-1">{errors.category.message}</p>}
            </div>

            {/* Purpose */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Purpose *</label>
              <div className="relative">
                <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text" placeholder="e.g. Monthly groceries" {...register("purpose")}
                  className="w-full h-14 bg-card border border-border/50 rounded-2xl pl-12 pr-4 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>
              {errors.purpose && <p className="text-xs text-danger mt-1">{errors.purpose.message}</p>}
            </div>

            {/* Paid To / Received From */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                {type === "income" ? "Received From" : "Paid To"}
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text" placeholder={type === "income" ? "e.g. Company Name" : "e.g. Store Name"} {...register("paidTo")}
                  className="w-full h-14 bg-card border border-border/50 rounded-2xl pl-12 pr-4 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            {/* Payment Account */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Payment Account *</label>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_ACCOUNTS.map((acc) => {
                  const Icon = accountIcons[acc.name] || Wallet;
                  const isSelected = selectedAccount === acc.name;
                  return (
                    <button
                      key={acc.name} type="button"
                      onClick={() => setValue("account", acc.name, { shouldValidate: true })}
                      className={cn(
                        "flex items-center gap-2 p-3 rounded-2xl border transition-all",
                        isSelected ? "border-primary bg-accent text-primary" : "border-border/50 bg-card text-muted-foreground"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-xs font-medium">{acc.name}</span>
                    </button>
                  );
                })}
              </div>
              {errors.account && <p className="text-xs text-danger mt-1">{errors.account.message}</p>}
            </div>

            {/* Payment Status */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Payment Status</label>
              <div className="flex gap-2">
                {PAYMENT_STATUSES.map((status) => {
                  const Icon = statusIcons[status];
                  const isSelected = selectedStatus === status;
                  return (
                    <button
                      key={status} type="button"
                      onClick={() => setValue("status", status)}
                      className={cn(
                        "flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-medium border transition-all capitalize",
                        isSelected ? statusColors[status] + " border-current" : "border-border/50 bg-card text-muted-foreground"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />{status}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reference Number */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Reference Number (optional)</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text" placeholder="e.g. INV-001" {...register("reference")}
                  className="w-full h-14 bg-card border border-border/50 rounded-2xl pl-12 pr-4 text-sm outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Notes (optional)</label>
              <div className="relative">
                <StickyNote className="absolute left-4 top-3 w-5 h-5 text-muted-foreground" />
                <textarea
                  placeholder="Add notes..." rows={3} {...register("notes")}
                  className="w-full bg-card border border-border/50 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none focus:border-primary transition-colors resize-none"
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit" disabled={isSubmitting}
              className={cn(
                "w-full h-14 rounded-2xl font-bold text-sm text-white transition-all active:scale-[0.98]",
                type === "income" ? "bg-primary hover:bg-primary-dark" : "bg-danger hover:bg-danger-dark"
              )}
            >
              Save Transaction
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}