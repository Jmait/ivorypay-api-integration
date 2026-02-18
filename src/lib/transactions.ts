export type TransactionType = "FUND" | "WITHDRAW_FIAT" | "WITHDRAW_CRYPTO";
export type TransactionStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  status: TransactionStatus;
  reference?: string;
  description: string;
  createdAt: string;
  meta?: Record<string, unknown>;
}

const STORAGE_KEY = "ivb_transactions";

export const saveTransaction = (tx: Omit<Transaction, "id" | "createdAt">) => {
  if (typeof window === "undefined") return;
  const existing = getTransactions();
  const newTx: Transaction = {
    ...tx,
    id: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newTx, ...existing]));
  return newTx;
};

export const getTransactions = (): Transaction[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const clearTransactions = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
};
