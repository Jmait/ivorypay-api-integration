"use client";

import { useState, useEffect } from "react";
import { collectionApi, supportApi } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { saveTransaction } from "@/lib/transactions";

type PaymentType = "FIAT" | "CRYPTO";

const FIAT_CURRENCIES = ["NGN"];

interface NetworkToken {
  token: string;
  tokenId: string;
  blockchain: string;
  isActive: boolean;
}
type NetworkTokensData = Record<string, NetworkToken[]>;

interface CollectionDetails {
  // FIAT
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  // CRYPTO
  address?: string;
  network?: string;
}

interface FundResult {
  reference: string;
  channel: "FIAT" | "CRYPTO";
  currency: string;
  fiatCurrency: string;
  amountInFiat: number;
  amountInCrypto?: number;
  email: string;
  validityPeriod: number;
  expiresAt?: string;
  collectionDetails: CollectionDetails;
}

export default function FundWalletPage() {
  const { user } = useAuth();
  const [type, setType] = useState<PaymentType>("FIAT");
  const [amount, setAmount] = useState("");
  const [baseFiat, setBaseFiat] = useState("NGN");
  const [networksData, setNetworksData] = useState<Record<string, NetworkToken[]>>({});
  const [tokensLoading, setTokensLoading] = useState(false);
  const [selectedNetworkName, setSelectedNetworkName] = useState("");
  const [selectedToken, setSelectedToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<FundResult | null>(null);

  useEffect(() => {
    if (type !== "CRYPTO") return;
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
  }, [type]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    setIsLoading(true);
    try {
      const blockchain = networksData[selectedNetworkName]?.[0]?.blockchain ?? "";
      const payload = {
        amount: parsedAmount,
        email: user?.email ?? "",
        type,
        mode: "API" as const,
        ...(type === "FIAT" ? { baseFiat } : { crypto: selectedToken, chain: blockchain }),
      };

      const res = await collectionApi.initiatePayment(payload);
      const txData: FundResult = res.data?.data;
      setResult(txData);
      saveTransaction({
        type: "FUND",
        amount: txData?.amountInFiat ?? parsedAmount,
        currency: txData?.fiatCurrency ?? (type === "FIAT" ? baseFiat : selectedToken),
        status: "PENDING",
        reference: txData?.reference,
        description: type === "FIAT"
          ? `Fund wallet via ${baseFiat} bank transfer`
          : `Fund wallet via ${selectedToken} on ${selectedNetworkName}`,
        meta: res.data,
      });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(
        axiosErr.response?.data?.message || "Failed to initiate payment. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setAmount("");
    setError("");
  };

  return (
    <div className="p-8 max-w-xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Fund Wallet</h1>
        <p className="text-gray-500 mt-1">Add money to your wallet via bank transfer or crypto.</p>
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
              <h2 className="font-semibold text-gray-900">Payment Initiated</h2>
              <p className="text-sm text-gray-500">Complete the payment using the details below</p>
            </div>
          </div>

          <div className="space-y-3 bg-gray-50 rounded-xl p-4 text-sm">
            {result.channel === "FIAT" ? (
              <>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Amount</span>
                  <span className="font-semibold text-gray-900">
                    {result.amountInFiat} {result.fiatCurrency}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Reference</span>
                  <span className="font-mono text-gray-900 break-all">{result.reference}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Bank Name</span>
                  <span className="text-gray-900">{result.collectionDetails.bankName}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Account Name</span>
                  <span className="text-gray-900">{result.collectionDetails.accountName}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Account Number</span>
                  <span className="font-mono text-gray-900">{result.collectionDetails.accountNumber}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Currency</span>
                  <span className="text-gray-900">{result.fiatCurrency}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Expires In</span>
                  <span className="text-gray-900">{result.validityPeriod / 60} minutes</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Amount</span>
                  <span className="font-semibold text-gray-900">
                    {result.amountInCrypto} {result.currency}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Fiat Equivalent</span>
                  <span className="text-gray-900">{result.amountInFiat} {result.fiatCurrency}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Reference</span>
                  <span className="font-mono text-gray-900 break-all">{result.reference}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Wallet Address</span>
                  <span className="font-mono text-gray-900 break-all">{result.collectionDetails.address}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Network</span>
                  <span className="text-gray-900">{result.collectionDetails.network}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500 text-xs uppercase tracking-wide">Token</span>
                  <span className="text-gray-900">{result.currency}</span>
                </div>
                {result.expiresAt && (
                  <div className="flex flex-col gap-1">
                    <span className="text-gray-500 text-xs uppercase tracking-wide">Expires At</span>
                    <span className="text-gray-900">
                      {new Date(result.expiresAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          <button
            onClick={reset}
            className="mt-5 w-full border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Make Another Payment
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Payment Type Toggle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="flex rounded-xl border border-gray-200 overflow-hidden">
                {(["FIAT", "CRYPTO"] as PaymentType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                      type === t
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {t === "FIAT" ? "Bank Transfer (Fiat)" : "Cryptocurrency"}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">
                  {type === "FIAT" ? baseFiat : selectedToken}
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="0.01"
                  step="any"
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded-xl pl-16 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Fiat Options */}
            {type === "FIAT" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  value={baseFiat}
                  onChange={(e) => setBaseFiat(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  {FIAT_CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Crypto Options */}
            {type === "CRYPTO" && (
              tokensLoading ? (
                <div className="text-sm text-gray-400 py-2">Loading networks...</div>
              ) : (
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
                      className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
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
                      className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                      {(networksData[selectedNetworkName] ?? [])
                        .filter((t) => t.isActive)
                        .map((t) => (
                          <option key={t.tokenId} value={t.token}>{t.token}</option>
                        ))}
                    </select>
                  </div>
                </div>
              )
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? "Processing..." : "Initiate Payment"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
