"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, X, Bell, Zap, Wifi, Building, CreditCard, Shield, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { getReminders, saveReminder, updateReminder, deleteReminder } from "@/lib/storage";
import { Reminder } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

const reminderTypes = [
  { value: "electricity", label: "Electricity Bill", icon: Zap, color: "text-yellow-500 bg-yellow-50 dark:bg-yellow-950/30" },
  { value: "internet", label: "Internet", icon: Wifi, color: "text-blue-500 bg-blue-50 dark:bg-blue-950/30" },
  { value: "rent", label: "Rent", icon: Building, color: "text-purple-500 bg-purple-50 dark:bg-purple-950/30" },
  { value: "emi", label: "EMI", icon: CreditCard, color: "text-red-500 bg-red-50 dark:bg-red-950/30" },
  { value: "insurance", label: "Insurance", icon: Shield, color: "text-green-500 bg-green-50 dark:bg-green-950/30" },
  { value: "custom", label: "Custom", icon: Bell, color: "text-gray-500 bg-gray-50 dark:bg-gray-950/30" },
];

const typeIcons: Record<string, any> = { electricity: Zap, internet: Wifi, rent: Building, emi: CreditCard, insurance: Shield, custom: Bell };

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<Reminder["type"]>("custom");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [frequency, setFrequency] = useState<Reminder["frequency"]>("monthly");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setReminders(getReminders()); setMounted(true); }, []);

  const handleAdd = () => {
    if (!title || !amount || !dueDate) return;
    saveReminder({ id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15), title, type, amount: Number(amount), dueDate, frequency, paid: false });
    setReminders(getReminders()); setShowAdd(false); setTitle(""); setAmount(""); setDueDate("");
  };

  const togglePaid = (r: Reminder) => { updateReminder(r.id, { ...r, paid: !r.paid }); setReminders(getReminders()); };

  if (!mounted) return null;

  const overdue = reminders.filter(r => !r.paid && new Date(r.dueDate) < new Date());
  const upcoming = reminders.filter(r => !r.paid && new Date(r.dueDate) >= new Date());
  const paid = reminders.filter(r => r.paid);

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-lg font-bold">Reminders</h1>
        <div className="ml-auto"><button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white"><Plus className="w-5 h-5" /></button></div>
      </div>

      {overdue.length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-danger uppercase mb-2 px-1">Overdue ({overdue.length})</h3>
          <div className="space-y-2">{overdue.map(r => <ReminderCard key={r.id} reminder={r} onToggle={togglePaid} onDelete={(id) => { deleteReminder(id); setReminders(getReminders()); }} />)}</div>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase mb-2 px-1">Upcoming ({upcoming.length})</h3>
          <div className="space-y-2">{upcoming.map(r => <ReminderCard key={r.id} reminder={r} onToggle={togglePaid} onDelete={(id) => { deleteReminder(id); setReminders(getReminders()); }} />)}</div>
        </div>
      )}

      {paid.length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-primary uppercase mb-2 px-1">Paid ({paid.length})</h3>
          <div className="space-y-2">{paid.map(r => <ReminderCard key={r.id} reminder={r} onToggle={togglePaid} onDelete={(id) => { deleteReminder(id); setReminders(getReminders()); }} />)}</div>
        </div>
      )}

      {reminders.length === 0 && !showAdd && (
        <div className="text-center py-16">
          <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No reminders yet</p>
          <p className="text-xs text-muted-foreground mt-1">Add bill reminders to never miss a payment</p>
        </div>
      )}

      <AnimatePresence>{showAdd && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4" onClick={() => setShowAdd(false)}>
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="bg-background rounded-3xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Add Reminder</h2>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {reminderTypes.map(rt => {
                    const Icon = rt.icon;
                    return (
                      <button key={rt.value} onClick={() => { setType(rt.value as Reminder["type"]); if (rt.value !== "custom") setTitle(rt.label); }}
                        className={cn("flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all", type === rt.value ? "border-primary bg-accent text-primary" : "border-border/50 bg-card text-muted-foreground")}>
                        <Icon className="w-4 h-4" /><span className="text-[10px] font-medium">{rt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Title</label><input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Amount</label><input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Due Date</label><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" /></div>
              <div><label className="text-xs font-medium text-muted-foreground mb-1.5 block">Frequency</label>
                <select value={frequency} onChange={e => setFrequency(e.target.value as Reminder["frequency"])} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none">
                  <option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option><option value="once">Once</option>
                </select>
              </div>
              <button onClick={handleAdd} disabled={!title || !amount || !dueDate} className="w-full h-12 rounded-2xl bg-primary text-white font-semibold text-sm disabled:opacity-50">Add Reminder</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}

function ReminderCard({ reminder: r, onToggle, onDelete }: { reminder: Reminder; onToggle: (r: Reminder) => void; onDelete: (id: string) => void }) {
  const Icon = typeIcons[r.type] || Bell;
  const isOverdue = !r.paid && new Date(r.dueDate) < new Date();
  return (
    <motion.div layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={cn("bg-card rounded-2xl p-4 border flex items-center gap-3", r.paid ? "border-primary/30" : isOverdue ? "border-danger/30" : "border-border/50")}>
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", r.paid ? "bg-accent text-primary" : isOverdue ? "bg-red-50 dark:bg-red-950/30 text-danger" : "bg-muted text-muted-foreground")}>
        {r.paid ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2"><span className={cn("text-sm font-medium", r.paid && "line-through text-muted-foreground")}>{r.title}</span>{isOverdue && <AlertTriangle className="w-3.5 h-3.5 text-danger" />}</div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-muted-foreground">{formatCurrency(r.amount)}</span>
          <span className="text-[10px] text-muted-foreground">•</span>
          <span className="text-xs text-muted-foreground">{formatDate(r.dueDate)}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">{r.frequency}</span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => onToggle(r)} className={cn("w-8 h-8 rounded-xl flex items-center justify-center", r.paid ? "bg-muted text-muted-foreground" : "bg-accent text-primary")}>
          {r.paid ? <Clock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
        </button>
        <button onClick={() => onDelete(r.id)} className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground"><X className="w-4 h-4" /></button>
      </div>
    </motion.div>
  );
}