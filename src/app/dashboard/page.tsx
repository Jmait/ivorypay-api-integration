"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { authApi } from "@/lib/api";

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  balance?: number;
  walletAddress?: string;
}

const quickActions = [
  {
    label: "Fund Wallet",
    description: "Add money to your wallet",
    href: "/dashboard/fund-wallet",
    color: "bg-green-50 text-green-600",
    iconBg: "bg-green-100",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    label: "Withdraw",
    description: "Send money to bank or crypto",
    href: "/dashboard/withdraw",
    color: "bg-purple-50 text-purple-600",
    iconBg: "bg-purple-100",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
  },
  {
    label: "Transactions",
    description: "View your history",
    href: "/dashboard/transactions",
    color: "bg-blue-50 text-blue-600",
    iconBg: "bg-blue-100",
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);

  useEffect(() => {
    authApi
      .getProfile()
      .then((res) => setProfile(res.data))
      .catch(() => {});
  }, []);

  const displayUser = profile ?? user;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Good day, {displayUser?.firstName ?? "User"} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s an overview of your account.</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white mb-8 shadow-lg">
        <p className="text-blue-100 text-sm font-medium mb-1">Available Balance</p>
        <p className="text-4xl font-bold mb-4">
          {profile?.balance !== undefined
            ? `₦${Number(profile.balance).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`
            : "—"}
        </p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full" />
          <span className="text-blue-100 text-sm">{displayUser?.email}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-md transition-shadow group"
          >
            <div className={`w-12 h-12 ${action.iconBg} rounded-xl flex items-center justify-center mb-3 ${action.color}`}>
              {action.icon}
            </div>
            <p className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {action.label}
            </p>
            <p className="text-sm text-gray-500 mt-0.5">{action.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
