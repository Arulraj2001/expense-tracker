"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Check,
  IndianRupee,
  ArrowRightLeft,
  Wallet,
  Landmark,
  Smartphone,
  CalendarDays,
  StickyNote,
} from "lucide-react";
import Link from "next/link";
import { getAccounts, getTransactions, saveTransaction } from "@/lib/storage";
import { Account, Transaction } from "@/lib/types";
import { formatCurrency, cn, getAccountBalance } from "@/lib/utils";

const iconMap: Record<string, any> = {
  Wallet, Landmark, Smartphone,
};

export default function TransferPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [fromAccount, setFromAccount] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const accs = getAccounts();
    setAccounts(accs);
    setTransactions(getTransactions());
    if (accs.length >= 2) {
      setFromAccount(accs[0].id);
      setToAccount(accs[1].id);
    }
    setMounted(true);
  }, []);

  const handleTransfer = () => {
    if (!fromAccount || !toAccount || !amount || fromAccount === toAccount) return;
    const numAmount = Number(amount);
    if (numAmount <= 0) return;

    const fromAcc = accounts.find((a) => a.id === fromAccount);
    const toAcc = accounts.find((a) => a.id === toAccount);

    const transferTx: Transaction = {
      id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15),
      type: "transfer",
      amount: numAmount,
      date,
      category: "Transfer",
      purpose: `Transfer to ${toAcc?.name || "Unknown"}`,
      paidTo: toAcc?.name || "",
      account: fromAccount,
      toAccount: toAccount,
      status: "completed",
      notes: notes || `Transfer from ${fromAcc?.name} to ${toAcc?.name}`,
    };

    saveTransaction(transferTx);
    setShowSuccess(true);
    setTimeout(() => router.push("/accounts"), 1500);
  };

  if (!mounted) return null;

  const fromBalance = getAccountBalance(transactions, fromAccount);
  const isValid = fromAccount && toAccount && fromAccount !== toAccount && Number(amount) > 0 && Number(amount) <= (fromBalance || Infinity);

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/accounts" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Transfer Money</h1>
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
            <h2 className="text-xl font-bold mb-1">Transfer Complete!</h2>
            <p className="text-sm text-muted-foreground">{formatCurrency(Number(amount))} transferred successfully</p>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-5"
          >
            {/* From Account */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">From Account</label>
              <div className="grid grid-cols-2 gap-2">
                {accounts.map((acc) => {
                  const Icon = iconMap[acc.icon] || Wallet;
                  const isSelected = fromAccount === acc.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => setFromAccount(acc.id)}
                      className={cn(
                        "flex items-center gap-3 p-4 rounded-2xl border transition-all text-left",
                        isSelected ? "border-primary bg-accent" : "border-border/50 bg-card"
                      )}
                    >
                      <Icon className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{acc.name}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(getAccountBalance(transactions, acc.id))}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Arrow */}
            <div className="flex justify-center">
              <div className="w-10 h-10 rounded-full bg-card border border-border/50 flex items-center justify-center">
                <ArrowRightLeft className="w-5 h-5 text-primary" />
              </div>
            </div>

            {/* To Account */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">To Account</label>
              <div className="grid grid-cols-2 gap-2">
                {accounts.map((acc) => {
                  const Icon = iconMap[acc.icon] || Wallet;
                  const isSelected = toAccount === acc.id;
                  return (
                    <button
                      key={acc.id}
                      onClick={() => setToAccount(acc.id)}
                      className={cn(
                        "flex items-center gap-3 p-4 rounded-2xl border transition-all text-left",
                        isSelected ? "border-primary bg-accent" : "border-border/50 bg-card"
                      )}
                    >
                      <Icon className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{acc.name}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(getAccountBalance(transactions, acc.id))}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Amount</label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="number" placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full h-14 bg-card border border-border/50 rounded-2xl pl-12 pr-4 text-xl font-bold outline-none focus:border-primary transition-colors"
                />
              </div>
              {fromBalance !== undefined && Number(amount) > fromBalance && (
                <p className="text-xs text-danger mt-1">Insufficient balance</p>
              )}
            </div>

            {/* Date */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
              <div className="relative">
                <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="date" value={date}
                  onChange={(e) => setDate(e.target.value)}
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
                  placeholder="Add notes..." rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-card border border-border/50 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none focus:border-primary transition-colors resize-none"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              onClick={handleTransfer}
              disabled={!isValid}
              className={cn(
                "w-full h-14 rounded-2xl font-bold text-sm text-white transition-all active:scale-[0.98]",
                isValid ? "bg-primary hover:bg-primary-dark" : "bg-muted-foreground/30 cursor-not-allowed"
              )}
            >
              Transfer {amount ? formatCurrency(Number(amount)) : ""}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}