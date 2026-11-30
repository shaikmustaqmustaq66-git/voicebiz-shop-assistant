import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowUpRight,
  AudioLines,
  CalendarDays,
  Check,
  CircleAlert,
  ClipboardList,
  IndianRupee,
  Mic,
  Package,
  Plus,
  ReceiptText,
  ShoppingBasket,
  Square,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildDailyReportSpeech,
  formatCurrency,
  formatDateKey,
  getLocalDateKey,
  isSpeechLanguage,
  isTransaction,
  parseTransactionTranscript,
  reportSpeechLanguage,
  speechLanguages,
  summarizeTransactions,
  type SpeechLanguage,
  type Transaction,
  type TransactionType,
} from "@/lib/transactions";

const STORAGE_KEY = "voicebiz.transactions.v1";

type TransactionDraft = Omit<Transaction, "id" | "createdAt">;

type SpeechRecognitionAlternativeLike = { transcript: string };
type SpeechRecognitionResultLike = ArrayLike<SpeechRecognitionAlternativeLike>;
type SpeechRecognitionEventLike = {
  results: ArrayLike<SpeechRecognitionResultLike>;
  resultIndex: number;
};
type SpeechRecognitionErrorLike = { error: string };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VoiceBiz – Your Shop, Your Voice" },
      {
        name: "description",
        content: "Track your shop's daily sales, purchases, and expenses with VoiceBiz.",
      },
      { property: "og:title", content: "VoiceBiz – Your Shop, Your Voice" },
      {
        property: "og:description",
        content: "A voice-first daily ledger for small shops in India.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  const browserWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
}

function isTransactionType(value: string): value is TransactionType {
  return value === "sale" || value === "purchase" || value === "expense";
}

function Index() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [todayKey, setTodayKey] = useState("");
  const [language, setLanguage] = useState<SpeechLanguage>("en");
  const [voiceAvailable, setVoiceAvailable] = useState<boolean | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState("Tap the microphone and say a sale, purchase, or expense.");
  const [notice, setNotice] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [pendingTransaction, setPendingTransaction] = useState<TransactionDraft | null>(null);
  const [manualType, setManualType] = useState<TransactionType>("sale");
  const [manualAmount, setManualAmount] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  const [manualError, setManualError] = useState("");
  const [reportSpeaking, setReportSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    setTodayKey(getLocalDateKey());
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setTransactions(parsed.filter(isTransaction).sort((a, b) => b.createdAt - a.createdAt));
        } else {
          setStorageError(true);
        }
      }
    } catch {
      setStorageError(true);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    setVoiceAvailable(getSpeechRecognitionConstructor() !== undefined);
    return () => {
      recognitionRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  const totals = useMemo(
    () => summarizeTransactions(transactions, todayKey),
    [transactions, todayKey],
  );

  const openReview = (draft: TransactionDraft) => {
    setPendingTransaction(draft);
    setReviewOpen(true);
  };

  const toggleVoiceCapture = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Recognition = getSpeechRecognitionConstructor();
    if (Recognition === undefined) {
      setVoiceAvailable(false);
      setVoiceMessage("Voice input isn't available in this browser. Add your transaction manually instead.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = speechLanguages.find((item) => item.code === language)?.locale ?? "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognitionRef.current = recognition;
    setVoiceAvailable(true);
    setVoiceMessage("Listening… say the transaction type and amount.");
    setListening(true);

    recognition.onresult = (event) => {
      const result = event.results[event.resultIndex] ?? event.results[event.results.length - 1];
      const transcript = result?.[0]?.transcript?.trim() ?? "";
      const parsed = parseTransactionTranscript(transcript, language);

      if (parsed.type === null || parsed.amount === null || parsed.amount <= 0) {
        const missingType = parsed.type === null;
        setVoiceMessage(
          missingType
            ? "I couldn't identify sale, purchase, or expense. Try again or enter it manually."
            : "I couldn't hear the amount clearly. Try again or enter it manually.",
        );
        return;
      }

      setVoiceMessage("Transaction recognized. Please review it before saving.");
      openReview({
        type: parsed.type,
        amount: parsed.amount,
        description: transcript || "Voice transaction",
        date: todayKey || getLocalDateKey(),
      });
    };

    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceMessage("Microphone permission is off. Allow microphone access or enter the transaction manually.");
      } else if (event.error === "no-speech") {
        setVoiceMessage("No speech was heard. Tap the microphone and try again.");
      } else {
        setVoiceMessage("Voice input stopped. You can try again or add a transaction manually.");
      }
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch {
      setListening(false);
      recognitionRef.current = null;
      setVoiceMessage("The microphone couldn't start. Check its permission or enter the transaction manually.");
    }
  };

  const submitManualTransaction = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(manualAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setManualError("Enter an amount greater than ₹0.");
      return;
    }

    setManualError("");
    setManualOpen(false);
    openReview({
      type: manualType,
      amount,
      description: manualDescription.trim() || "Manual entry",
      date: todayKey || getLocalDateKey(),
    });
  };

  const confirmTransaction = () => {
    if (pendingTransaction === null) return;

    const savedTransaction: Transaction = {
      ...pendingTransaction,
      id: window.crypto.randomUUID(),
      createdAt: Date.now(),
    };
    const updatedTransactions = [savedTransaction, ...transactions];
    setTransactions(updatedTransactions);
    setPendingTransaction(null);
    setReviewOpen(false);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTransactions));
      setStorageError(false);
      setNotice("Saved on this device. Today's totals are up to date.");
    } catch {
      setStorageError(true);
      setNotice("Added for this session, but this device could not save it for later.");
    }
  };

  const speakDailyReport = () => {
    if (!("speechSynthesis" in window)) {
      setNotice("Spoken reports aren't available in this browser.");
      return;
    }

    if (reportSpeaking) {
      window.speechSynthesis.cancel();
      setReportSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(buildDailyReportSpeech(reportSpeechLanguage, totals));
    utterance.lang =
      speechLanguages.find((item) => item.code === reportSpeechLanguage)?.locale ?? "hi-IN";
    utterance.onstart = () => setReportSpeaking(true);
    utterance.onend = () => setReportSpeaking(false);
    utterance.onerror = () => {
      setReportSpeaking(false);
      setNotice("The report couldn't be spoken on this device.");
    };
    window.speechSynthesis.speak(utterance);
  };

  const closeReview = (open: boolean) => {
    setReviewOpen(open);
    if (!open) setPendingTransaction(null);
  };

  const summaryCards = [
    {
      label: "Total Sales",
      amount: totals.sales,
      detail: "Money received today",
      icon: <TrendingUp aria-hidden="true" />,
      tone: "sales",
    },
    {
      label: "Total Purchases",
      amount: totals.purchases,
      detail: "Stock bought today",
      icon: <ShoppingBasket aria-hidden="true" />,
      tone: "purchases",
    },
    {
      label: "Total Expenses",
      amount: totals.expenses,
      detail: "Shop costs today",
      icon: <ReceiptText aria-hidden="true" />,
      tone: "expenses",
    },
    {
      label: "Remaining Amount",
      amount: totals.remaining,
      detail: "Sales after outgoings",
      icon: <Wallet aria-hidden="true" />,
      tone: "remaining",
    },
  ];

  return (
    <main className="app-shell min-h-screen bg-background text-foreground">
      <header className="app-header">
        <div className="app-container app-header-inner">
          <a className="brand-lockup" href="/" aria-label="VoiceBiz home">
            <span className="brand-mark" aria-hidden="true">
              <AudioLines />
            </span>
            <span className="brand-copy">
              <span className="brand-name">VoiceBiz</span>
              <span className="brand-caption">YOUR DAILY LEDGER</span>
            </span>
          </a>
          <div className="header-actions">
            <div className="header-date">
              <CalendarDays aria-hidden="true" />
              <span>{todayKey ? formatDateKey(todayKey) : "Today"}</span>
            </div>
            <Button className="header-add-button" title="Add transaction" onClick={() => setManualOpen(true)}>
              <Plus aria-hidden="true" />
              Add transaction
            </Button>
          </div>
        </div>
      </header>

      <div className="app-container dashboard-content">
        <section className="dashboard-intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">A clearer picture of your shop</p>
            <h1 id="page-title" className="page-title">
              VoiceBiz <span>– Your Shop, Your Voice</span>
            </h1>
            <p className="page-subtitle">Your sales, spending, and balance — all in one place.</p>
          </div>
          <div className="today-chip">
            <span className="today-dot" aria-hidden="true" />
            {todayKey ? `Today · ${formatDateKey(todayKey)}` : "Today"}
          </div>
        </section>

        <section className="summary-grid" aria-label="Today's totals">
          {summaryCards.map((card) => (
            <article className="summary-card" key={card.label}>
              <div className={`summary-icon summary-icon--${card.tone}`}>{card.icon}</div>
              <p className="summary-label">{card.label}</p>
              <p className={`summary-amount summary-amount--${card.tone}`}>
                {formatCurrency(card.amount)}
              </p>
              <p className="summary-detail">{card.detail}</p>
            </article>
          ))}
        </section>

        <section className="workbench-grid" aria-label="Voice entry and daily report">
          <article className="voice-panel">
            <div className="voice-panel-topline">
              <div>
                <p className="voice-kicker">QUICK ENTRY</p>
                <h2 className="voice-title">Say it. We’ll keep track.</h2>
                <p className="voice-description">
                  Speak naturally — include the sale, purchase, or expense and its amount.
                </p>
              </div>
              <span className="voice-panel-icon" aria-hidden="true">
                <Mic />
              </span>
            </div>

            <div className="voice-controls">
              <div className="voice-language-control">
                <label className="voice-control-label" id="voice-language-label">
                  SPEAK IN
                </label>
                <Select
                  value={language}
                  onValueChange={(value) => {
                    if (isSpeechLanguage(value)) setLanguage(value);
                  }}
                >
                  <SelectTrigger className="language-select" aria-labelledby="voice-language-label">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {speechLanguages.map((option) => (
                      <SelectItem key={option.code} value={option.code}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="mic-action">
                <Button
                  className={`voice-mic-button${listening ? " is-recording" : ""}`}
                  size="icon"
                  aria-label={listening ? "Stop listening" : "Speak Your Transaction"}
                  aria-pressed={listening}
                  onClick={toggleVoiceCapture}
                >
                  {listening ? <Square aria-hidden="true" /> : <Mic aria-hidden="true" />}
                </Button>
                <span className="mic-action-label">{listening ? "Listening…" : "Speak Your Transaction"}</span>
              </div>
            </div>

            <p className="voice-status" role="status" aria-live="polite">
              {listening && <span className="listening-indicator" aria-hidden="true" />}
              {voiceMessage}
            </p>
            {voiceAvailable === false && (
              <p className="voice-fallback-note">
                <CircleAlert aria-hidden="true" /> Voice input isn't supported here. Use manual entry below.
              </p>
            )}
            <div className="voice-panel-bottom">
              <span className="voice-privacy-note">
                <span className="privacy-dot" aria-hidden="true" /> Your entries stay on this device
              </span>
              <Button className="manual-entry-button" variant="outline" onClick={() => setManualOpen(true)}>
                <Plus aria-hidden="true" /> Enter manually
              </Button>
            </div>
          </article>

          <article className="report-panel" aria-labelledby="report-title">
            <div className="section-heading-row">
              <div className="section-heading-icon report-heading-icon" aria-hidden="true">
                <ClipboardList />
              </div>
              <div>
                <p className="eyebrow">YOUR DAY AT A GLANCE</p>
                <h2 id="report-title" className="section-title">Daily report</h2>
              </div>
            </div>

            <div className="report-list">
              <div className="report-row">
                <span><ArrowUpRight aria-hidden="true" /> Total sales</span>
                <strong className="report-value report-value--sales">{formatCurrency(totals.sales)}</strong>
              </div>
              <div className="report-row">
                <span><Package aria-hidden="true" /> Total purchases</span>
                <strong className="report-value report-value--purchases">{formatCurrency(totals.purchases)}</strong>
              </div>
              <div className="report-row">
                <span><ArrowDownRight aria-hidden="true" /> Total expenses</span>
                <strong className="report-value report-value--expenses">{formatCurrency(totals.expenses)}</strong>
              </div>
            </div>

            <div className="report-balance">
              <span><IndianRupee aria-hidden="true" /> Remaining amount</span>
              <strong>{formatCurrency(totals.remaining)}</strong>
            </div>

            <Button className="report-speak-button" variant="secondary" onClick={speakDailyReport}>
              {reportSpeaking ? <Square aria-hidden="true" /> : <AudioLines aria-hidden="true" />}
              {reportSpeaking ? "Stop report" : "Listen to today’s report in Hindi"}
            </Button>
          </article>
        </section>

        <section className="history-section" aria-labelledby="history-title">
          <div className="history-header">
            <div>
              <p className="eyebrow">EVERYTHING YOU’VE LOGGED</p>
              <h2 id="history-title" className="section-title">Transaction history</h2>
            </div>
            <span className="history-count">
              {storageReady ? `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}` : "Loading"}
            </span>
          </div>

          {storageError && (
            <div className="storage-warning" role="status">
              <CircleAlert aria-hidden="true" />
              <span>This device couldn’t save your entries. They may not remain after you refresh.</span>
            </div>
          )}
          {notice && <p className="notice-message" role="status">{notice}</p>}

          {transactions.length === 0 ? (
            <div className="history-empty">
              <span className="empty-icon" aria-hidden="true"><IndianRupee /></span>
              <div>
                <p className="empty-title">Your ledger starts here</p>
                <p className="empty-description">Your saved sales, purchases, and expenses will appear here.</p>
              </div>
              <Button variant="outline" onClick={() => setManualOpen(true)}>
                <Plus aria-hidden="true" /> Add first entry
              </Button>
            </div>
          ) : (
            <ul className="transactions-list">
              {transactions.map((transaction) => (
                <li className="transaction-row" key={transaction.id}>
                  <span className={`transaction-type-icon transaction-type-icon--${transaction.type}`} aria-hidden="true">
                    {transaction.type === "sale" ? <TrendingUp /> : transaction.type === "purchase" ? <ShoppingBasket /> : <ReceiptText />}
                  </span>
                  <div className="transaction-main">
                    <div className="transaction-title-row">
                      <span className={`transaction-type-tag transaction-type-tag--${transaction.type}`}>
                        {transaction.type}
                      </span>
                      <span className="transaction-date">{formatDateKey(transaction.date)}</span>
                    </div>
                    <p className="transaction-description">{transaction.description}</p>
                  </div>
                  <strong className={`transaction-amount transaction-amount--${transaction.type}`}>
                    {transaction.type === "sale" ? "+" : "−"}{formatCurrency(transaction.amount)}
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="dashboard-footer">
          <span><span className={`footer-status-dot${storageError ? " is-warning" : ""}`} aria-hidden="true" />
            {storageError ? "Device storage unavailable" : "Saved on this device"}
          </span>
          <span>Made for your everyday business</span>
        </footer>
      </div>

      <Dialog open={manualOpen} onOpenChange={setManualOpen}>
        <DialogContent className="manual-dialog">
          <DialogHeader>
            <span className="dialog-mark" aria-hidden="true"><ReceiptText /></span>
            <DialogTitle>Add a transaction</DialogTitle>
            <DialogDescription>Enter the details below. You’ll review them before they’re saved.</DialogDescription>
          </DialogHeader>
          <form className="manual-form" onSubmit={submitManualTransaction}>
            <label className="form-field">
              <span className="form-label">Type</span>
              <Select value={manualType} onValueChange={(value) => {
                if (isTransactionType(value)) setManualType(value);
              }}>
                <SelectTrigger aria-label="Transaction type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sale">Sale</SelectItem>
                  <SelectItem value="purchase">Purchase</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </label>
            <label className="form-field">
              <span className="form-label">Amount (₹)</span>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={manualAmount}
                onChange={(event) => setManualAmount(event.target.value)}
                aria-invalid={manualError !== ""}
                aria-describedby={manualError ? "manual-amount-error" : undefined}
                autoFocus
                required
              />
              {manualError && <span className="form-error" id="manual-amount-error">{manualError}</span>}
            </label>
            <label className="form-field">
              <span className="form-label">Description <span className="optional-label">(optional)</span></span>
              <Input
                value={manualDescription}
                onChange={(event) => setManualDescription(event.target.value)}
                placeholder="e.g. Rice bags, electricity bill"
                maxLength={120}
              />
            </label>
            <DialogFooter className="manual-dialog-footer">
              <Button type="button" variant="outline" onClick={() => setManualOpen(false)}>Cancel</Button>
              <Button type="submit"><Check aria-hidden="true" /> Review transaction</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={closeReview}>
        <DialogContent className="review-dialog">
          <DialogHeader>
            <span className="dialog-mark dialog-mark--review" aria-hidden="true"><Check /></span>
            <DialogTitle>Review before saving</DialogTitle>
            <DialogDescription>Make sure this transaction looks right.</DialogDescription>
          </DialogHeader>
          {pendingTransaction && (
            <div className="review-details">
              <div className="review-detail-row">
                <span>Transaction type</span>
                <span className={`transaction-type-tag transaction-type-tag--${pendingTransaction.type}`}>
                  {pendingTransaction.type}
                </span>
              </div>
              <div className="review-detail-row review-amount-row">
                <span>Amount</span>
                <strong>{formatCurrency(pendingTransaction.amount)}</strong>
              </div>
              <div className="review-detail-description">
                <span>Description</span>
                <p>{pendingTransaction.description}</p>
              </div>
            </div>
          )}
          <DialogFooter className="review-dialog-footer">
            <Button variant="outline" onClick={() => closeReview(false)}>Cancel</Button>
            <Button onClick={confirmTransaction}><Check aria-hidden="true" /> Confirm &amp; save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
