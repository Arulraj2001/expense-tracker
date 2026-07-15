"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, X, PiggyBank, Bike, Car, Laptop, Home, Plane, Target, CalendarDays, TrendingUp, Gift } from "lucide-react";
import Link from "next/link";
import { getGoals, saveGoal, updateGoal, deleteGoal } from "@/lib/storage";
import { SavingGoal } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

const goalIcons: Record<string, any> = { emergency: Gift, bike: Bike, car: Car, laptop: Laptop, house: Home, vacation: Plane, custom: Target };
const goalColors: Record<string, string> = { emergency: "text-red-500 bg-red-50", bike: "text-blue-500 bg-blue-50", car: "text-purple-500 bg-purple-50", laptop: "text-cyan-500 bg-cyan-50", house: "text-green-500 bg-green-50", vacation: "text-amber-500 bg-amber-50", custom: "text-gray-500 bg-gray-50" };
const goalNames = ["Emergency Fund", "Bike", "Car", "Laptop", "House", "Vacation"];

export default function GoalsPage() {
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState(""); const [category, setCategory] = useState<SavingGoal["category"]>("emergency"); const [targetAmount, setTargetAmount] = useState(""); const [currentAmount, setCurrentAmount] = useState(""); const [deadline, setDeadline] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setGoals(getGoals()); setMounted(true); }, []);

  const handleAdd = () => {
    if (!name || !targetAmount || !deadline) return;
    saveGoal({ id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15), name, icon: category, targetAmount: Number(targetAmount), currentAmount: Number(currentAmount) || 0, deadline, category, color: goalColors[category] || "#22c55e" });
    setGoals(getGoals()); setShowAdd(false); setName(""); setTargetAmount(""); setCurrentAmount(""); setDeadline("");
  };

  if (!mounted) return null;

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-lg font-bold">Savings Goals</h1>
        <div className="ml-auto"><button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white"><Plus className="w-5 h-5" /></button></div>
      </div>

      <div className="space-y-3">
        {goals.map((g, i) => {
          const percent = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
          const Icon = goalIcons[g.category] || Target;
          const daysLeft = Math.ceil((new Date(g.deadline).getTime() - Date.now()) / 86400000);
          return (
            <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="bg-card rounded-2xl p-5 border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", goalColors[g.category] || "bg-muted")}><Icon className="w-5 h-5" /></div>
                  <div><h3 className="font-semibold text-sm">{g.name}</h3><p className="text-[10px] text-muted-foreground">{daysLeft > 0 ? `${daysLeft} days left` : "Overdue"}</p></div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">{percent}%</p>
                </div>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden mb-2">
                <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 1, delay: i * 0.1 }}
                  className={cn("h-full rounded-full", percent >= 100 ? "bg-primary" : "bg-primary")} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{formatCurrency(g.currentAmount)} saved</span>
                <span className="font-medium">{formatCurrency(g.targetAmount)} target</span>
              </div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                <span className="text-[10px] text-muted-foreground flex items-center gap-1"><CalendarDays className="w-3 h-3" />{formatDate(g.deadline)}</span>
                <div className="flex gap-1">
                  <button onClick={() => { const add = prompt("Add amount:"); if (add) { const amt = Number(add); updateGoal(g.id, { ...g, currentAmount: g.currentAmount + amt }); setGoals(getGoals()); } }} className="text-[10px] px-2 py-1 rounded-lg bg-accent text-primary font-medium">Add Funds</button>
                  <button onClick={() => { deleteGoal(g.id); setGoals(getGoals()); }} className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center text-muted-foreground"><X className="w-3 h-3" /></button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {goals.length === 0 && <div className="text-center py-16"><PiggyBank className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No savings goals yet</p></div>}

      <AnimatePresence>{showAdd && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4" onClick={() => setShowAdd(false)}>
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="bg-background rounded-3xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">New Savings Goal</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(goalIcons).slice(0, 7).map(([key, Icon]) => (
                  <button key={key} onClick={() => { setCategory(key as SavingGoal["category"]); if (key !== "custom") setName(goalNames[Object.keys(goalIcons).indexOf(key)] || key); }}
                    className={cn("flex flex-col items-center gap-1 p-3 rounded-2xl border text-[10px] capitalize", category === key ? "border-primary bg-accent text-primary" : "border-border/50 bg-card text-muted-foreground")}>
                    <Icon className="w-4 h-4" />{key === "emergency" ? "Emergency" : key}
                  </button>
                ))}
              </div>
              <input type="text" placeholder="Goal Name" value={name} onChange={e => setName(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Target Amount" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
                <input type="number" placeholder="Current (0)" value={currentAmount} onChange={e => setCurrentAmount(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              </div>
              <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <button onClick={handleAdd} disabled={!name || !targetAmount || !deadline} className="w-full h-12 rounded-2xl bg-primary text-white font-semibold text-sm disabled:opacity-50">Create Goal</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}