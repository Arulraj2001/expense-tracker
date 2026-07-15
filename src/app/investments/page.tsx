"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, X, TrendingUp, TrendingDown, Landmark, BarChart3, LineChart, Coins, Bitcoin, PiggyBank, Building2 } from "lucide-react";
import Link from "next/link";
import { getInvestments, saveInvestment, deleteInvestment } from "@/lib/storage";
import { Investment } from "@/lib/types";
import { formatCurrency, cn } from "@/lib/utils";

const invIcons: Record<string, any> = { mutual_funds: BarChart3, stocks: TrendingUp, fd: Landmark, rd: Landmark, gold: Coins, crypto: Bitcoin, ppf: PiggyBank, epf: Building2, custom: LineChart };
const invColors: Record<string, string> = { mutual_funds: "text-purple-500 bg-purple-50 dark:bg-purple-950/30", stocks: "text-blue-500 bg-blue-50 dark:bg-blue-950/30", fd: "text-green-500 bg-green-50 dark:bg-green-950/30", rd: "text-cyan-500 bg-cyan-50 dark:bg-cyan-950/30", gold: "text-amber-500 bg-amber-50 dark:bg-amber-950/30", crypto: "text-orange-500 bg-orange-50 dark:bg-orange-950/30", ppf: "text-red-500 bg-red-50 dark:bg-red-950/30", epf: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/30", custom: "text-gray-500 bg-gray-50 dark:bg-gray-950/30" };

export default function InvestmentsPage() {
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState(""); const [type, setType] = useState<Investment["type"]>("mutual_funds"); const [amount, setAmount] = useState(""); const [currentValue, setCurrentValue] = useState(""); const [purchaseDate, setPurchaseDate] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setInvestments(getInvestments()); setMounted(true); }, []);

  const handleAdd = () => {
    if (!name || !amount || !purchaseDate) return;
    const invAmt = Number(amount); const currVal = Number(currentValue) || invAmt;
    saveInvestment({ id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15), name, type, amount: invAmt, currentValue: currVal, returns: currVal - invAmt, purchaseDate });
    setInvestments(getInvestments()); setShowAdd(false); setName(""); setAmount(""); setCurrentValue(""); setPurchaseDate("");
  };

  if (!mounted) return null;

  const totalInvested = investments.reduce((s, i) => s + i.amount, 0);
  const totalValue = investments.reduce((s, i) => s + i.currentValue, 0);
  const totalReturns = totalValue - totalInvested;

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-lg font-bold">Investments</h1>
        <div className="ml-auto"><button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white"><Plus className="w-5 h-5" /></button></div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-card rounded-2xl p-3 border border-border/50"><p className="text-[8px] text-muted-foreground uppercase">Invested</p><p className="text-sm font-bold mt-0.5">{formatCurrency(totalInvested)}</p></div>
        <div className="bg-card rounded-2xl p-3 border border-border/50"><p className="text-[8px] text-muted-foreground uppercase">Current</p><p className="text-sm font-bold mt-0.5">{formatCurrency(totalValue)}</p></div>
        <div className="bg-card rounded-2xl p-3 border border-border/50"><p className="text-[8px] text-muted-foreground uppercase">Returns</p><p className={cn("text-sm font-bold mt-0.5", totalReturns >= 0 ? "text-primary" : "text-danger")}>{totalReturns >= 0 ? "+" : ""}{formatCurrency(totalReturns)}</p></div>
      </div>

      <div className="space-y-2">
        {investments.map((inv, i) => {
          const Icon = invIcons[inv.type] || LineChart;
          const retPct = inv.amount > 0 ? Math.round(((inv.currentValue - inv.amount) / inv.amount) * 100) : 0;
          return (
            <motion.div key={inv.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card rounded-2xl p-4 border border-border/50 flex items-center gap-3">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", invColors[inv.type] || "bg-muted")}><Icon className="w-5 h-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2"><span className="text-sm font-medium">{inv.name}</span><span className="text-[8px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">{inv.type.replace("_", " ")}</span></div>
                <div className="flex items-center gap-2 mt-0.5 text-xs">
                  <span className="text-muted-foreground">Invested: {formatCurrency(inv.amount)}</span>
                  <span className={cn("font-medium", retPct >= 0 ? "text-primary" : "text-danger")}>{retPct >= 0 ? "+" : ""}{retPct}%</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{formatCurrency(inv.currentValue)}</p>
              </div>
              <button onClick={() => { deleteInvestment(inv.id); setInvestments(getInvestments()); }} className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground"><X className="w-4 h-4" /></button>
            </motion.div>
          );
        })}
      </div>

      {investments.length === 0 && <div className="text-center py-16"><TrendingUp className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No investments yet</p></div>}

      <AnimatePresence>{showAdd && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4" onClick={() => setShowAdd(false)}>
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="bg-background rounded-3xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Add Investment</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(invIcons).map(([key, Icon]) => (
                  <button key={key} onClick={() => { setType(key as Investment["type"]); if (key !== "custom") setName(key.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())); }}
                    className={cn("flex flex-col items-center gap-1 p-2 rounded-2xl border text-[8px] capitalize", type === key ? "border-primary bg-accent text-primary" : "border-border/50 bg-card text-muted-foreground")}>
                    <Icon className="w-4 h-4" /><span className="text-center">{key.replace("_", " ")}</span>
                  </button>
                ))}
              </div>
              <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Invested Amount" value={amount} onChange={e => setAmount(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
                <input type="number" placeholder="Current Value" value={currentValue} onChange={e => setCurrentValue(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              </div>
              <input type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <button onClick={handleAdd} disabled={!name || !amount || !purchaseDate} className="w-full h-12 rounded-2xl bg-primary text-white font-semibold text-sm disabled:opacity-50">Add Investment</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}