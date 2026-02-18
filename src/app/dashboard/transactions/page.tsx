"use client";

import { useEffect, useState } from "react";
import { getTransactions, clearTransactions, Transaction } from "@/lib/transactions";

const TYPE_LABELS: Record<Transaction["type"], string> = {
  FUND: "Fund Wallet",
  WITHDRAW_FIAT: "Bank Withdrawal",
  WITHDRAW_CRYPTO: "Crypto Withdrawal",
};

const TYPE_COLORS: Record<Transaction["type"], string> = {
  FUND: "bg-green-100 text-green-700",
  WITHDRAW_FIAT: "bg-purple-100 text-purple-700",
  WITHDRAW_CRYPTO: "bg-orange-100 text-orange-700",
};

const STATUS_COLORS: Record<Transaction["status"], string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  SUCCESS: "bg-green-100 text-green-700",
  FAILED: "bg-red-100 text-red-700",
};

const TYPE_ICONS: Record<Transaction["type"], React.ReactNode> = {
  FUND: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  ),
  WITHDRAW_FIAT: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  ),
  WITHDRAW_CRYPTO: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    setTransactions(getTransactions());
  }, []);

  const handleClear = () => {
    clearTransactions();
    setTransactions([]);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-gray-500 mt-1">Your recent funding and withdrawal activity.</p>
        </div>
        {transactions.length > 0 && (
          <button
            onClick={handleClear}
            className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
          >
            Clear history
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-gray-900 font-semibold mb-1">No transactions yet</h3>
          <p className="text-gray-500 text-sm">
            Fund your wallet or make a withdrawal to see transactions here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500 uppercase tracking-wide">
            <span>Description</span>
            <span>Type</span>
            <span>Amount</span>
            <span>Status</span>
            <span>Date</span>
          </div>

          {/* Rows */}
          <ul className="divide-y divide-gray-100">
            {transactions.map((tx) => (
              <li key={tx.id} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-6 py-4 items-center hover:bg-gray-50 transition-colors">
                {/* Description */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${TYPE_COLORS[tx.type]}`}>
                    {TYPE_ICONS[tx.type]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{tx.description}</p>
                    {tx.reference && (
                      <p className="text-xs text-gray-400 truncate font-mono">{tx.reference}</p>
                    )}
                  </div>
                </div>

                {/* Type */}
                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${TYPE_COLORS[tx.type]}`}>
                  {TYPE_LABELS[tx.type]}
                </span>

                {/* Amount */}
                <span className={`text-sm font-semibold ${tx.type === "FUND" ? "text-green-600" : "text-gray-900"}`}>
                  {tx.type === "FUND" ? "+" : "-"}{tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} {tx.currency}
                </span>

                {/* Status */}
                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${STATUS_COLORS[tx.status]}`}>
                  {tx.status}
                </span>

                {/* Date */}
                <span className="text-xs text-gray-500">{formatDate(tx.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
