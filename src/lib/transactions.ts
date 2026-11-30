export const speechLanguages = [
  { code: "te", label: "తెలుగు · Telugu", locale: "te-IN" },
  { code: "hi", label: "हिन्दी · Hindi", locale: "hi-IN" },
  { code: "en", label: "English", locale: "en-IN" },
  { code: "ta", label: "தமிழ் · Tamil", locale: "ta-IN" },
  { code: "kn", label: "ಕನ್ನಡ · Kannada", locale: "kn-IN" },
] as const;

export type SpeechLanguage = (typeof speechLanguages)[number]["code"];
export type TransactionType = "sale" | "purchase" | "expense";
export const reportSpeechLanguage: SpeechLanguage = "hi";

export type Transaction = {
  id: string;
  date: string;
  createdAt: number;
  type: TransactionType;
  amount: number;
  description: string;
};

export type TransactionTotals = {
  sales: number;
  purchases: number;
  expenses: number;
  remaining: number;
};

export function isSpeechLanguage(value: string): value is SpeechLanguage {
  return speechLanguages.some((language) => language.code === value);
}

const transactionWords: Record<SpeechLanguage, Record<TransactionType, string[]>> = {
  en: {
    sale: ["sale", "sold", "selling", "income", "cash received"],
    purchase: ["purchase", "bought", "buy", "restocked"],
    expense: ["expense", "spent", "paid", "payment", "bill", "cost"],
  },
  hi: {
    sale: ["बिक्री", "बेचा", "बेची", "बेचने"],
    purchase: ["खरीद", "खरीदा", "खरीदी", "खरीदारी"],
    expense: ["खर्च", "खर्चा", "भुगतान"],
  },
  te: {
    sale: ["అమ్మకం", "విక్రయం", "అమ్మాను", "అమ్మిన"],
    purchase: ["కొనుగోలు", "కొన్న", "కొన్నాను"],
    expense: ["ఖర్చు", "వ్యయం"],
  },
  ta: {
    sale: ["விற்பனை", "விற்ற", "விற்க"],
    purchase: ["கொள்முதல்", "வாங்கினேன்", "வாங்கியது", "வாங்க"],
    expense: ["செலவு", "செலவானது"],
  },
  kn: {
    sale: ["ಮಾರಾಟ", "ಮಾರಿದೆ", "ಮಾರಿದ"],
    purchase: ["ಖರೀದಿ", "ಖರೀದಿಸಿದೆ", "ಖರೀದಿಸಿದ"],
    expense: ["ಖರ್ಚು", "ವೆಚ್ಚ"],
  },
};

const numberWords: Record<SpeechLanguage, Record<string, number>> = {
  en: {
    zero: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    thirteen: 13,
    fourteen: 14,
    fifteen: 15,
    sixteen: 16,
    seventeen: 17,
    eighteen: 18,
    nineteen: 19,
    twenty: 20,
    thirty: 30,
    forty: 40,
    fifty: 50,
    sixty: 60,
    seventy: 70,
    eighty: 80,
    ninety: 90,
    hundred: 100,
    thousand: 1_000,
    lakh: 100_000,
  },
  hi: {
    ek: 1,
    एक: 1,
    do: 2,
    दो: 2,
    teen: 3,
    तीन: 3,
    char: 4,
    चार: 4,
    paanch: 5,
    पांच: 5,
    पाँच: 5,
    chhah: 6,
    छह: 6,
    saat: 7,
    सात: 7,
    aath: 8,
    आठ: 8,
    nau: 9,
    नौ: 9,
    das: 10,
    दस: 10,
    gyarah: 11,
    ग्यारह: 11,
    barah: 12,
    बारह: 12,
    pandrah: 15,
    पंद्रह: 15,
    bees: 20,
    बीस: 20,
    tees: 30,
    तीस: 30,
    chalis: 40,
    चालीस: 40,
    pachas: 50,
    पचास: 50,
    sau: 100,
    सौ: 100,
    hundred: 100,
    hazaar: 1_000,
    हजार: 1_000,
    हज़ार: 1_000,
    thousand: 1_000,
    lakh: 100_000,
    लाख: 100_000,
  },
  te: {
    okati: 1,
    ఒకటి: 1,
    rendu: 2,
    రెండు: 2,
    moodu: 3,
    మూడు: 3,
    naalugu: 4,
    నాలుగు: 4,
    aidu: 5,
    ఐదు: 5,
    aaru: 6,
    ఆరు: 6,
    edu: 7,
    ఏడు: 7,
    enimidi: 8,
    ఎనిమిది: 8,
    tommidi: 9,
    తొమ్మిది: 9,
    padi: 10,
    పది: 10,
    iravai: 20,
    ఇరవై: 20,
    muppai: 30,
    ముప్పై: 30,
    yabai: 50,
    యాభై: 50,
    vanda: 100,
    వంద: 100,
    hundred: 100,
    veyyi: 1_000,
    వెయ్యి: 1_000,
    thousand: 1_000,
    laksha: 100_000,
    లక్ష: 100_000,
    lakh: 100_000,
  },
  ta: {
    onru: 1,
    ஒன்று: 1,
    rendu: 2,
    இரண்டு: 2,
    moonru: 3,
    மூன்று: 3,
    naangu: 4,
    நான்கு: 4,
    aindhu: 5,
    ஐந்து: 5,
    aaru: 6,
    ஆறு: 6,
    ezhu: 7,
    ஏழு: 7,
    ettu: 8,
    எட்டு: 8,
    onbathu: 9,
    ஒன்பது: 9,
    pathu: 10,
    பத்து: 10,
    irupathu: 20,
    இருபது: 20,
    muppathu: 30,
    முப்பது: 30,
    aimbathu: 50,
    ஐம்பது: 50,
    nooru: 100,
    நூறு: 100,
    hundred: 100,
    aayiram: 1_000,
    ஆயிரம்: 1_000,
    thousand: 1_000,
    latcham: 100_000,
    லட்சம்: 100_000,
    lakh: 100_000,
  },
  kn: {
    ondu: 1,
    ಒಂದು: 1,
    eradu: 2,
    ಎರಡು: 2,
    mooru: 3,
    ಮೂರು: 3,
    naalku: 4,
    ನಾಲ್ಕು: 4,
    aidu: 5,
    ಐದು: 5,
    aaru: 6,
    ಆರು: 6,
    elu: 7,
    ಏಳು: 7,
    entu: 8,
    ಎಂಟು: 8,
    ombattu: 9,
    ಒಂಬತ್ತು: 9,
    hattu: 10,
    ಹತ್ತು: 10,
    ippattu: 20,
    ಇಪ್ಪತ್ತು: 20,
    muppattu: 30,
    ಮೂವತ್ತು: 30,
    aivattu: 50,
    ಐವತ್ತು: 50,
    nooru: 100,
    ನೂರು: 100,
    hundred: 100,
    saavira: 1_000,
    ಸಾವಿರ: 1_000,
    thousand: 1_000,
    laksha: 100_000,
    ಲಕ್ಷ: 100_000,
    lakh: 100_000,
  },
};

function normalizeDigits(text: string): string {
  const digitBlockStarts = [0x0966, 0x0c66, 0x0be6, 0x0ce6, 0x0660, 0x06f0];
  return Array.from(text, (character) => {
    const codePoint = character.codePointAt(0);
    if (codePoint === undefined) return character;
    const blockStart = digitBlockStarts.find(
      (start) => codePoint >= start && codePoint <= start + 9,
    );
    return blockStart === undefined ? character : String(codePoint - blockStart);
  }).join("");
}

function amountFromWords(text: string, language: SpeechLanguage): number | null {
  const dictionary = numberWords[language];
  const tokens = text
    .toLocaleLowerCase()
    .replace(/[.,!?;:।]/gu, "")
    .split(/\s+/u)
    .filter((token) => token in dictionary);

  if (tokens.length === 0) return null;

  let total = 0;
  let current = 0;
  for (const token of tokens) {
    const value = dictionary[token];
    if (value === undefined) continue;
    if (value === 100) {
      current = Math.max(current, 1) * value;
    } else if (value >= 1_000) {
      total += Math.max(current, 1) * value;
      current = 0;
    } else {
      current += value;
    }
  }

  return total + current;
}

function extractAmount(text: string, language: SpeechLanguage): number | null {
  const normalized = normalizeDigits(text);
  const numericAmount = normalized.match(/\d[\d,]*(?:\.\d{1,2})?/u)?.[0];
  const amount = numericAmount
    ? Number(numericAmount.replaceAll(",", ""))
    : amountFromWords(normalized, language);

  return amount !== null && amount !== undefined && Number.isFinite(amount) ? amount : null;
}

export function parseTransactionTranscript(
  transcript: string,
  language: SpeechLanguage,
): { type: TransactionType | null; amount: number | null } {
  const normalized = transcript.toLocaleLowerCase();
  let type: TransactionType | null = null;
  for (const candidate of ["sale", "purchase", "expense"] as const) {
    if (transactionWords[language][candidate].some((word) => normalized.includes(word))) {
      type = candidate;
      break;
    }
  }

  return { type, amount: extractAmount(normalized, language) };
}

export function summarizeTransactions(
  transactions: readonly Transaction[],
  date: string,
): TransactionTotals {
  const totals: TransactionTotals = { sales: 0, purchases: 0, expenses: 0, remaining: 0 };
  for (const transaction of transactions) {
    if (transaction.date !== date) continue;
    if (transaction.type === "sale") totals.sales += transaction.amount;
    if (transaction.type === "purchase") totals.purchases += transaction.amount;
    if (transaction.type === "expense") totals.expenses += transaction.amount;
  }
  totals.sales = Math.round(totals.sales * 100) / 100;
  totals.purchases = Math.round(totals.purchases * 100) / 100;
  totals.expenses = Math.round(totals.expenses * 100) / 100;
  totals.remaining = Math.round((totals.sales - totals.purchases - totals.expenses) * 100) / 100;
  return totals;
}

export function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== "object" || value === null) return false;
  const transaction = value as Record<string, unknown>;
  return (
    typeof transaction["id"] === "string" &&
    typeof transaction["date"] === "string" &&
    typeof transaction["createdAt"] === "number" &&
    (transaction["type"] === "sale" ||
      transaction["type"] === "purchase" ||
      transaction["type"] === "expense") &&
    typeof transaction["amount"] === "number" &&
    Number.isFinite(transaction["amount"]) &&
    transaction["amount"] > 0 &&
    typeof transaction["description"] === "string"
  );
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) return dateKey;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

export function buildDailyReportSpeech(
  language: SpeechLanguage,
  totals: TransactionTotals,
): string {
  const value = (amount: number) => new Intl.NumberFormat(speechLanguages.find((item) => item.code === language)?.locale ?? "en-IN", {
    maximumFractionDigits: 2,
  }).format(amount);

  const reports: Record<SpeechLanguage, string> = {
    en: `Today's report. Sales: ${value(totals.sales)} rupees. Purchases: ${value(totals.purchases)} rupees. Expenses: ${value(totals.expenses)} rupees. Remaining amount: ${value(totals.remaining)} rupees.`,
    hi: `आज की रिपोर्ट। बिक्री: ${value(totals.sales)} रुपये। खरीद: ${value(totals.purchases)} रुपये। खर्च: ${value(totals.expenses)} रुपये। बाकी राशि: ${value(totals.remaining)} रुपये।`,
    te: `ఈ రోజు నివేదిక. అమ్మకాలు: ${value(totals.sales)} రూపాయలు. కొనుగోళ్లు: ${value(totals.purchases)} రూపాయలు. ఖర్చులు: ${value(totals.expenses)} రూపాయలు. మిగిలిన మొత్తం: ${value(totals.remaining)} రూపాయలు.`,
    ta: `இன்றைய அறிக்கை. விற்பனை: ${value(totals.sales)} ரூபாய். கொள்முதல்: ${value(totals.purchases)} ரூபாய். செலவுகள்: ${value(totals.expenses)} ரூபாய். மீதமுள்ள தொகை: ${value(totals.remaining)} ரூபாய்.`,
    kn: `ಇಂದಿನ ವರದಿ. ಮಾರಾಟ: ${value(totals.sales)} ರೂಪಾಯಿ. ಖರೀದಿ: ${value(totals.purchases)} ರೂಪಾಯಿ. ಖರ್ಚು: ${value(totals.expenses)} ರೂಪಾಯಿ. ಉಳಿದ ಮೊತ್ತ: ${value(totals.remaining)} ರೂಪಾಯಿ.`,
  };
  return reports[language];
}