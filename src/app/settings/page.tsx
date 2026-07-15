"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Moon,
  Sun,
  Globe,
  Download,
  Upload,
  RotateCcw,
  Info,
  Shield,
  ChevronRight,
  FileSpreadsheet,
  FileJson,
  FileText as FileTextIcon,
  Check,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import { CURRENCIES } from "@/lib/constants";
import { getCurrency, setCurrency, getTransactions } from "@/lib/storage";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [selectedCurrency, setSelectedCurrency] = useState("INR");
  const [exportSuccess, setExportSuccess] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setSelectedCurrency(getCurrency());
    setMounted(true);
  }, []);

  const handleExportCSV = () => {
    const transactions = getTransactions();
    if (transactions.length === 0) return;
    const headers = ["Date", "Type", "Category", "Purpose", "Paid To", "Account", "Amount", "Status", "Reference", "Notes"];
    const rows = transactions.map((t) => [
      t.date, t.type, t.category, t.purpose, t.paidTo, t.account, t.amount, t.status, t.reference || "", t.notes || ""
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pocket-ledger-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportSuccess("CSV exported!");
    setTimeout(() => setExportSuccess(""), 2000);
  };

  const handleExportJSON = () => {
    const transactions = getTransactions();
    if (transactions.length === 0) return;
    const blob = new Blob([JSON.stringify(transactions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pocket-ledger-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportSuccess("JSON exported!");
    setTimeout(() => setExportSuccess(""), 2000);
  };

  const handleImport = (type: "csv" | "json") => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = type === "json" ? ".json" : ".csv";
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          if (type === "json") {
            const data = JSON.parse(content);
            if (Array.isArray(data)) {
              localStorage.setItem("pocket_ledger_transactions", JSON.stringify(data));
              setExportSuccess("Data imported successfully!");
              setTimeout(() => setExportSuccess(""), 2000);
              window.location.reload();
            }
          }
        } catch {
          setExportSuccess("Invalid file format");
          setTimeout(() => setExportSuccess(""), 2000);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  if (!mounted) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const menuItems: { section: string; items: any[] }[] = [
    {
      section: "Preferences",
      items: [
        {
          icon: theme === "dark" ? Moon : Sun,
          label: "Theme",
          value: theme === "dark" ? "Dark" : "Light",
          action: toggleTheme,
          toggle: true,
        },
        {
          icon: Globe,
          label: "Currency",
          value: selectedCurrency,
          type: "currency",
        },
      ],
    },
    {
      section: "Export Data",
      items: [
        { icon: FileSpreadsheet, label: "Export as CSV", action: handleExportCSV },
        { icon: FileJson, label: "Export as JSON", action: handleExportJSON },
        { icon: FileTextIcon, label: "Export as PDF", value: "Coming soon", disabled: true },
      ],
    },
    {
      section: "Import Data",
      items: [
        { icon: Upload, label: "Import CSV", value: ".csv file", action: () => handleImport("csv") },
        { icon: Upload, label: "Import JSON", value: ".json file", action: () => handleImport("json") },
      ],
    },
    {
      section: "About",
      items: [
        { icon: Info, label: "App Info", value: "v1.0.0" },
        { icon: Shield, label: "Privacy", value: "Your data stays on device" },
      ],
    },
  ];

  return (
    <div className="pb-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="w-9 h-9 rounded-xl bg-card flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-bold">Settings</h1>
      </div>

      {/* Export Success Toast */}
      <AnimatePresence>
        {exportSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-primary text-white px-6 py-3 rounded-2xl shadow-lg flex items-center gap-2 text-sm font-medium"
          >
            <Check className="w-4 h-4" />
            {exportSuccess}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {menuItems.map((section) => (
          <div key={section.section}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              {section.section}
            </h3>
            <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
              {section.items.map((item, i) => (
                <div
                  key={item.label}
                  onClick={item.action ? item.action : undefined}
                  className={cn(
                    "flex items-center justify-between p-4",
                    i < section.items.length - 1 && "border-b border-border/50",
                    item.action && "cursor-pointer active:bg-muted/50 transition-colors"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center">
                      <item.icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className={cn("text-sm font-medium", item.disabled && "opacity-50")}>
                        {item.label}
                      </p>
                      {item.value && (
                        <p className="text-xs text-muted-foreground mt-0.5">{item.value}</p>
                      )}
                    </div>
                  </div>

                  {item.type === "currency" ? (
                    <select
                      value={selectedCurrency}
                      onChange={(e) => {
                        setSelectedCurrency(e.target.value);
                        setCurrency(e.target.value);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-medium bg-muted rounded-xl px-3 py-2 outline-none border-none"
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
                      ))}
                    </select>
                  ) : item.toggle ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); item.action(); }}
                      className={cn(
                        "w-12 h-7 rounded-full transition-colors relative",
                        theme === "dark" ? "bg-primary" : "bg-muted-foreground/30"
                      )}
                    >
                      <motion.div
                        animate={{ x: theme === "dark" ? 22 : 2 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="w-5 h-5 bg-white rounded-full absolute top-1 shadow-sm"
                      />
                    </button>
                  ) : item.disabled ? (
                    <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-8">
        <p className="text-xs text-muted-foreground">Pocket Ledger v1.0.0</p>
        <p className="text-[10px] text-muted-foreground mt-1">Made with ❤️</p>
      </div>
    </div>
  );
}