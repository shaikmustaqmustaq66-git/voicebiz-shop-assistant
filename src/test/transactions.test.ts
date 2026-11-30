import { describe, expect, it } from "vitest";

import {
  parseTransactionTranscript,
  reportSpeechLanguage,
  speechLanguages,
  summarizeTransactions,
  type Transaction,
} from "@/lib/transactions";

describe("VoiceBiz transaction helpers", () => {
  it("speaks daily reports in Hindi", () => {
    expect(reportSpeechLanguage).toBe("hi");
  });

  it("offers speech recognition for Telugu, Hindi, English, Tamil, and Kannada", () => {
    expect(speechLanguages.map(({ code, locale }) => [code, locale])).toEqual([
      ["te", "te-IN"],
      ["hi", "hi-IN"],
      ["en", "en-IN"],
      ["ta", "ta-IN"],
      ["kn", "kn-IN"],
    ]);
  });

  it("recognizes an English sale and an Indian-rupee amount", () => {
    expect(parseTransactionTranscript("sale for ₹1,250", "en")).toEqual({
      type: "sale",
      amount: 1250,
    });
  });

  it("reads Hindi transaction words and Devanagari digits", () => {
    expect(parseTransactionTranscript("बिक्री ₹४५०", "hi")).toEqual({
      type: "sale",
      amount: 450,
    });
  });

  it("reads a spoken Hindi amount in words", () => {
    expect(parseTransactionTranscript("खरीद दो हजार", "hi")).toEqual({
      type: "purchase",
      amount: 2000,
    });
  });

  it("recognizes Telugu, Tamil, and Kannada transaction types", () => {
    expect(parseTransactionTranscript("₹500 ఖర్చు", "te").type).toBe("expense");
    expect(parseTransactionTranscript("விற்பனை ₹750", "ta").type).toBe("sale");
    expect(parseTransactionTranscript("ಖರೀದಿ ₹900", "kn").type).toBe("purchase");
  });

  it("calculates today's remaining amount as sales minus purchases and expenses", () => {
    const transactions: Transaction[] = [
      { id: "1", date: "2026-11-28", createdAt: 1, type: "sale", amount: 500, description: "Cash sale" },
      { id: "2", date: "2026-11-28", createdAt: 2, type: "purchase", amount: 120, description: "Stock" },
      { id: "3", date: "2026-11-28", createdAt: 3, type: "expense", amount: 30, description: "Delivery" },
      { id: "4", date: "2026-11-27", createdAt: 4, type: "sale", amount: 100, description: "Yesterday" },
    ];

    expect(summarizeTransactions(transactions, "2026-11-28")).toEqual({
      sales: 500,
      purchases: 120,
      expenses: 30,
      remaining: 350,
    });
  });
});