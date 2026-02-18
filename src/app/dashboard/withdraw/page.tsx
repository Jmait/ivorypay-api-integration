"use client";

import { useState, useEffect } from "react";
import { payoutApi, supportApi } from "@/lib/api";
import { saveTransaction } from "@/lib/transactions";

type WithdrawType = "FIAT" | "CRYPTO";

interface Bank {
  bankIdentifier: string;
  bankName: string;
  bankCode: string;
}

interface WithdrawResult {
  reference?: string;
  status?: string;
  [key: string]: unknown;
}

interface NetworkToken {
  token: string;
  tokenId: string;
  blockchain: string;
  isActive: boolean;
}

export default function WithdrawPage() {
  const [type, setType] = useState<WithdrawType>("FIAT");

  // Fiat state
  const [banks, setBanks] = useState<Bank[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [selectedBankId, setSelectedBankId] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [fiatAmount, setFiatAmount] = useState("");
  const [fiatCurrency, setFiatCurrency] = useState("NGN");
  const [payoutMethod, setPayoutMethod] = useState("BANK_TRANSFER");

  // Crypto state
  const [networksData, setNetworksData] = useState<Record<string, NetworkToken[]>>({});
  const [tokensLoading, setTokensLoading] = useState(false);
  const [selectedNetworkName, setSelectedNetworkName] = useState("");
  const [selectedToken, setSelectedToken] = useState("");
  const [address, setAddress] = useState("");
  const [cryptoAmount, setCryptoAmount] = useState("");

  // Shared state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<WithdrawResult | null>(null);

  useEffect(() => {
    if (type === "FIAT") {
      setBanksLoading(true);
      payoutApi
        .getBanks()
        .then((res) => {
          console.log("getBanks response:", res.data);
          const data = res.data;
          if (Array.isArray(data)) {
            setBanks(data);
          } else if (Array.isArray(data?.data)) {
            setBanks(data.data);
          } else if (Array.isArray(data?.data?.banks)) {
            setBanks(data.data.banks);
          } else {
            setBanks([]);
          }
        })
        .catch((err) => { console.error("getBanks error:", err); setBanks([]); })
        .finally(() => setBanksLoading(false));
    } else {
      setTokensLoading(true);
      supportApi
        .getSupportedTokens()
        .then((res) => {
          const data: Record<string, NetworkToken[]> = res.data?.data ?? {};
          setNetworksData(data);
          const firstNetwork = Object.keys(data)[0] ?? "";
          setSelectedNetworkName(firstNetwork);
          setSelectedToken(data[firstNetwork]?.[0]?.token ?? "");
        })
        .catch(() => setNetworksData({}))
        .finally(() => setTokensLoading(false));
    }
  }, [type]);

  const handleFiatSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setIsLoading(true);

    try {
      const res = await payoutApi.fiatPayout({
        amount: parseFloat(fiatAmount),
        token: "USDT",
        fiatCurrency,
        payoutMethod,
        accountNumber,
        bankId: selectedBankId,
      });
      setResult(res.data);
      saveTransaction({
        type: "WITHDRAW_FIAT",
        amount: parseFloat(fiatAmount),
        currency: fiatCurrency,
        status: "PENDING",
        reference: res.data?.reference,
        description: `Bank withdrawal — ${accountNumber}`,
        meta: res.data,
      });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "Withdrawal failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCryptoSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setIsLoading(true);

    try {
      const blockchain = networksData[selectedNetworkName]?.[0]?.blockchain ?? "";
      const res = await payoutApi.cryptoPayout({
        network: blockchain,
        address,
        amount: parseFloat(cryptoAmount),
      });
      setResult(res.data);
      saveTransaction({
        type: "WITHDRAW_CRYPTO",
        amount: parseFloat(cryptoAmount),
        currency: selectedToken,
        status: "PENDING",
        reference: res.data?.reference,
        description: `Crypto withdrawal to ${address.slice(0, 8)}...`,
        meta: res.data,
      });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "Withdrawal failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError("");
    setFiatAmount("");
    setCryptoAmount("");
    setAccountNumber("");
    setAddress("");
    setSelectedBankId("");
  };

  return (
    <div className="p-8 max-w-xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Withdraw Funds</h1>
        <p className="text-gray-500 mt-1">Send money to a bank account or crypto wallet.</p>
      </div>

      {result ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Withdrawal Initiated</h2>
              <p className="text-sm text-gray-500">Your withdrawal is being processed</p>
            </div>
          </div>

          <div className="space-y-3 bg-gray-50 rounded-xl p-4 text-sm">
            {Object.entries(result).map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1">
                <span className="text-gray-500 text-xs uppercase tracking-wide">{k}</span>
                <span className="text-gray-900 break-all font-medium">{String(v)}</span>
              </div>
            ))}
          </div>

          <button
            onClick={reset}
            className="mt-5 w-full border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Make Another Withdrawal
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* Type Toggle */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Withdrawal Method
            </label>
            <div className="flex rounded-xl border border-gray-200 overflow-hidden">
              {(["FIAT", "CRYPTO"] as WithdrawType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); setError(""); }}
                  className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                    type === t
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {t === "FIAT" ? "Bank Transfer" : "Cryptocurrency"}
                </button>
              ))}
            </div>
          </div>

          {/* Fiat Form */}
          {type === "FIAT" && (
            <form onSubmit={handleFiatSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                  <input
                    type="number"
                    value={fiatAmount}
                    onChange={(e) => setFiatAmount(e.target.value)}
                    required
                    min="0.01"
                    step="any"
                    placeholder="0.00"
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <select
                    value={fiatCurrency}
                    onChange={(e) => setFiatCurrency(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {["NGN"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank
                </label>
                {banksLoading ? (
                  <div className="text-sm text-gray-400 py-2">Loading banks...</div>
                ) : (
                  <select
                    value={selectedBankId}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="">Select a bank</option>
                    {banks.map((bank) => (
                      <option key={bank.bankIdentifier} value={bank.bankCode}>
                        {bank.bankName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  required
                  placeholder="0123456789"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payout Method
                </label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="MOBILE_MONEY">Mobile Money</option>
                </select>
              </div>


              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? "Processing..." : "Withdraw via Bank"}
              </button>
            </form>
          )}

          {/* Crypto Form */}
          {type === "CRYPTO" && (
            tokensLoading ? (
              <div className="text-sm text-gray-400 py-2">Loading networks...</div>
            ) : (
            <form onSubmit={handleCryptoSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Network
                  </label>
                  <select
                    value={selectedNetworkName}
                    onChange={(e) => {
                      const name = e.target.value;
                      setSelectedNetworkName(name);
                      setSelectedToken(networksData[name]?.[0]?.token ?? "");
                    }}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {Object.keys(networksData).map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Token
                  </label>
                  <select
                    value={selectedToken}
                    onChange={(e) => setSelectedToken(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    {(networksData[selectedNetworkName] ?? [])
                      .filter((t) => t.isActive)
                      .map((t) => (
                        <option key={t.tokenId} value={t.token}>{t.token}</option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Wallet Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  placeholder="0x..."
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount (min 0.01)
                </label>
                <input
                  type="number"
                  value={cryptoAmount}
                  onChange={(e) => setCryptoAmount(e.target.value)}
                  required
                  min="0.01"
                  step="any"
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? "Processing..." : "Withdraw via Crypto"}
              </button>
            </form>
            )
          )}
        </div>
      )}
    </div>
  );
}
