"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, X, User, CalendarDays, DollarSign, TrendingUp, TrendingDown, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { getLoans, saveLoan, updateLoan, deleteLoan } from "@/lib/storage";
import { Loan } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [person, setPerson] = useState(""); const [type, setType] = useState<"borrowed" | "lent">("lent"); const [amount, setAmount] = useState(""); const [dueDate, setDueDate] = useState(""); const [notes, setNotes] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setLoans(getLoans()); setMounted(true); }, []);

  const handleAdd = () => {
    if (!person || !amount || !dueDate) return;
    saveLoan({ id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15), person, type, amount: Number(amount), remainingAmount: Number(amount), dueDate, status: "pending", notes, history: [] });
    setLoans(getLoans()); setShowAdd(false); setPerson(""); setAmount(""); setDueDate(""); setNotes("");
  };

  const addPayment = (loan: Loan, paymentAmount: string) => {
    if (!paymentAmount) return;
    const amt = Number(paymentAmount);
    const newRemaining = loan.remainingAmount - amt;
    const updated: Loan = {
      ...loan,
      remainingAmount: Math.max(0, newRemaining),
      status: newRemaining <= 0 ? "paid" : loan.status,
      history: [...loan.history, { id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15), amount: amt, date: new Date().toISOString().split("T")[0] }],
    };
    updateLoan(loan.id, updated);
    setLoans(getLoans());
  };

  if (!mounted) return null;

  const borrowed = loans.filter(l => l.type === "borrowed");
  const lent = loans.filter(l => l.type === "lent");
  const totalBorrowed = borrowed.reduce((s, l) => s + l.remainingAmount, 0);
  const totalLent = lent.reduce((s, l) => s + l.remainingAmount, 0);

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-lg font-bold">Loans</h1>
        <div className="ml-auto"><button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white"><Plus className="w-5 h-5" /></button></div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-card rounded-2xl p-4 border border-border/50"><p className="text-[10px] text-muted-foreground uppercase">You Lent</p><p className="text-lg font-bold text-primary mt-1">{formatCurrency(totalLent)}</p></div>
        <div className="bg-card rounded-2xl p-4 border border-border/50"><p className="text-[10px] text-muted-foreground uppercase">You Borrowed</p><p className="text-lg font-bold text-danger mt-1">{formatCurrency(totalBorrowed)}</p></div>
      </div>

      {[...borrowed, ...lent].map((l, i) => {
        const isOverdue = l.status === "pending" && new Date(l.dueDate) < new Date();
        return (
          <motion.div key={l.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card rounded-2xl p-4 border border-border/50 mb-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", l.type === "lent" ? "bg-accent text-primary" : "bg-red-50 dark:bg-red-950/30 text-danger")}>
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-medium">{l.person}</h3>
                  <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full", l.type === "lent" ? "bg-accent text-primary" : "bg-red-50 dark:bg-red-950/30 text-danger")}>{l.type === "lent" ? "Lent" : "Borrowed"}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{formatCurrency(l.remainingAmount)}</p>
                <p className="text-[10px] text-muted-foreground">of {formatCurrency(l.amount)}</p>
              </div>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden mb-3">
              <motion.div initial={{ width: 0 }} animate={{ width: `${((l.amount - l.remainingAmount) / l.amount) * 100}%` }} className="h-full rounded-full bg-primary" />
            </div>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1 text-muted-foreground"><CalendarDays className="w-3 h-3" />{formatDate(l.dueDate)}</div>
              <span className={cn("px-2 py-0.5 rounded-full font-medium text-[10px]", l.status === "paid" ? "bg-accent text-primary" : isOverdue ? "bg-red-50 dark:bg-red-950/30 text-danger" : "bg-muted text-muted-foreground")}>
                {l.status === "paid" ? "Paid" : isOverdue ? "Overdue" : "Pending"}
              </span>
            </div>
            {l.status !== "paid" && (
              <div className="flex gap-2 mt-3">
                <input id={`pay-${l.id}`} type="number" placeholder="Amount" className="flex-1 h-10 bg-muted rounded-xl px-3 text-xs outline-none" />
                <button onClick={() => { const inp = document.getElementById(`pay-${l.id}`) as HTMLInputElement; addPayment(l, inp.value); inp.value = ""; }} className="px-4 h-10 bg-primary text-white rounded-xl text-xs font-semibold">Pay</button>
                <button onClick={() => { deleteLoan(l.id); setLoans(getLoans()); }} className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground"><X className="w-4 h-4" /></button>
              </div>
            )}
            {l.history.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <p className="text-[10px] text-muted-foreground font-medium mb-2">Payment History</p>
                {l.history.map(h => (
                  <div key={h.id} className="flex items-center justify-between text-xs py-1">
                    <span className="text-muted-foreground">{formatDate(h.date)}</span>
                    <span className="font-medium text-primary">{formatCurrency(h.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        );
      })}

      {loans.length === 0 && <div className="text-center py-16"><User className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No loans yet</p></div>}

      <AnimatePresence>{showAdd && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4" onClick={() => setShowAdd(false)}>
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="bg-background rounded-3xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Add Loan</h2>
            <div className="space-y-4">
              <div className="flex gap-2"><button onClick={() => setType("lent")} className={cn("flex-1 py-3 rounded-xl text-sm font-semibold", type === "lent" ? "bg-primary text-white" : "bg-card text-muted-foreground")}>I Lent</button><button onClick={() => setType("borrowed")} className={cn("flex-1 py-3 rounded-xl text-sm font-semibold", type === "borrowed" ? "bg-danger text-white" : "bg-card text-muted-foreground")}>I Borrowed</button></div>
              <input type="text" placeholder="Person Name" value={person} onChange={e => setPerson(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <input type="text" placeholder="Notes (optional)" value={notes} onChange={e => setNotes(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <button onClick={handleAdd} disabled={!person || !amount || !dueDate} className="w-full h-12 rounded-2xl bg-primary text-white font-semibold text-sm disabled:opacity-50">Add Loan</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}