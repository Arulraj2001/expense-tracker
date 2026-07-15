"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, X, Film, Music, ShoppingBag, Play, MoreHorizontal, CalendarDays, DollarSign, TrendingUp } from "lucide-react";
import Link from "next/link";
import { getSubscriptions, saveSubscription, updateSubscription, deleteSubscription } from "@/lib/storage";
import { Subscription } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

const subIcons: Record<string, any> = { netflix: Film, spotify: Music, prime: ShoppingBag, youtube: Play, custom: MoreHorizontal };
const subColors: Record<string, string> = { netflix: "text-red-500 bg-red-50 dark:bg-red-950/30", spotify: "text-green-500 bg-green-50 dark:bg-green-950/30", prime: "text-blue-500 bg-blue-50 dark:bg-blue-950/30", youtube: "text-red-500 bg-red-50 dark:bg-red-950/30", custom: "text-purple-500 bg-purple-50 dark:bg-purple-950/30" };

const defaultSubs = [
  { name: "Netflix", plan: "Premium", monthlyCost: 649, yearlyCost: 7788, category: "netflix" as const },
  { name: "Spotify", plan: "Individual", monthlyCost: 119, yearlyCost: 1428, category: "spotify" as const },
  { name: "Amazon Prime", plan: "Annual", monthlyCost: 299, yearlyCost: 1499, category: "prime" as const },
  { name: "YouTube Premium", plan: "Individual", monthlyCost: 129, yearlyCost: 1548, category: "youtube" as const },
];

export default function SubscriptionsPage() {
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState(""); const [plan, setPlan] = useState(""); const [monthlyCost, setMonthlyCost] = useState(""); const [yearlyCost, setYearlyCost] = useState(""); const [renewalDate, setRenewalDate] = useState(""); const [category, setCategory] = useState<Subscription["category"]>("custom");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setSubs(getSubscriptions()); setMounted(true); }, []);

  const handleAdd = () => {
    if (!name || !monthlyCost || !renewalDate) return;
    saveSubscription({
      id: crypto.randomUUID?.() || Math.random().toString(36).substring(2, 15), name, plan: plan || name, monthlyCost: Number(monthlyCost), yearlyCost: Number(yearlyCost) || Number(monthlyCost) * 12, renewalDate, category, status: "active"
    });
    setSubs(getSubscriptions()); setShowAdd(false); setName(""); setPlan(""); setMonthlyCost(""); setYearlyCost(""); setRenewalDate("");
  };

  const handleAddDefault = (s: typeof defaultSubs[0]) => {
    const nextMonth = new Date(); nextMonth.setMonth(nextMonth.getMonth() + 1);
    saveSubscription({
      id: crypto.randomUUID() || Math.random().toString(36).substring(2, 15), name: s.name, plan: s.plan, monthlyCost: s.monthlyCost, yearlyCost: s.yearlyCost,
      renewalDate: nextMonth.toISOString().split("T")[0], category: s.category, status: "active"
    });
    setSubs(getSubscriptions());
  };

  if (!mounted) return null;

  const totalMonthly = subs.filter(s => s.status === "active").reduce((sum, s) => sum + s.monthlyCost, 0);
  const totalYearly = subs.filter(s => s.status === "active").reduce((sum, s) => sum + s.yearlyCost, 0);

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-lg font-bold">Subscriptions</h1>
        <div className="ml-auto"><button onClick={() => setShowAdd(true)} className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white"><Plus className="w-5 h-5" /></button></div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-card rounded-2xl p-4 border border-border/50"><p className="text-[10px] text-muted-foreground uppercase font-medium">Monthly Cost</p><p className="text-lg font-bold text-primary mt-1">{formatCurrency(totalMonthly)}</p></div>
        <div className="bg-card rounded-2xl p-4 border border-border/50"><p className="text-[10px] text-muted-foreground uppercase font-medium">Yearly Cost</p><p className="text-lg font-bold text-danger mt-1">{formatCurrency(totalYearly)}</p></div>
      </div>

      {/* Quick Add Defaults */}
      <div className="mb-4">
        <h3 className="text-xs font-semibold text-muted-foreground uppercase mb-2 px-1">Quick Add</h3>
        <div className="grid grid-cols-2 gap-2">
          {defaultSubs.map(s => {
            const Icon = subIcons[s.category];
            return (
              <button key={s.name} onClick={() => handleAddDefault(s)} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/50 text-left hover:border-primary/50 transition-colors">
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", subColors[s.category])}><Icon className="w-4 h-4" /></div>
                <div><p className="text-sm font-medium">{s.name}</p><p className="text-[10px] text-muted-foreground">{formatCurrency(s.monthlyCost)}/mo</p></div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        {subs.map((s, i) => {
          const Icon = subIcons[s.category] || MoreHorizontal;
          const isUpcoming = new Date(s.renewalDate) <= new Date(Date.now() + 7 * 86400000) && s.status === "active";
          return (
            <motion.div key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className={cn("bg-card rounded-2xl p-4 border flex items-center gap-3", isUpcoming ? "border-amber-500/50" : "border-border/50")}>
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", subColors[s.category] || "bg-muted")}><Icon className="w-5 h-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2"><span className="text-sm font-medium">{s.name}</span>{isUpcoming && <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-600 font-medium">Renewing</span>}</div>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                  <span>{s.plan}</span><span>•</span><span>{formatCurrency(s.monthlyCost)}/mo</span>
                </div>
                <div className="flex items-center gap-1 mt-1"><CalendarDays className="w-3 h-3 text-muted-foreground" /><span className="text-[10px] text-muted-foreground">Renew: {formatDate(s.renewalDate)}</span></div>
              </div>
              <button onClick={() => { deleteSubscription(s.id); setSubs(getSubscriptions()); }} className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center text-muted-foreground"><X className="w-4 h-4" /></button>
            </motion.div>
          );
        })}
      </div>

      {subs.length === 0 && <div className="text-center py-12"><Film className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-sm text-muted-foreground">No subscriptions yet</p></div>}

      <AnimatePresence>{showAdd && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4" onClick={() => setShowAdd(false)}>
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="bg-background rounded-3xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Add Subscription</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(subIcons).map(([key, Icon]) => (
                  <button key={key} onClick={() => { setCategory(key as Subscription["category"]); if (key !== "custom") setName(key.charAt(0).toUpperCase() + key.slice(1)); }}
                    className={cn("flex flex-col items-center gap-1 p-3 rounded-2xl border text-[10px] capitalize", category === key ? "border-primary bg-accent text-primary" : "border-border/50 bg-card text-muted-foreground")}>
                    <Icon className="w-4 h-4" />{key}
                  </button>
                ))}
              </div>
              <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <input type="text" placeholder="Plan" value={plan} onChange={e => setPlan(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Monthly" value={monthlyCost} onChange={e => setMonthlyCost(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
                <input type="number" placeholder="Yearly" value={yearlyCost} onChange={e => setYearlyCost(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              </div>
              <input type="date" value={renewalDate} onChange={e => setRenewalDate(e.target.value)} className="w-full h-12 bg-card border border-border/50 rounded-2xl px-4 text-sm outline-none focus:border-primary" />
              <button onClick={handleAdd} disabled={!name || !monthlyCost || !renewalDate} className="w-full h-12 rounded-2xl bg-primary text-white font-semibold text-sm disabled:opacity-50">Add Subscription</button>
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}