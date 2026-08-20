/**
 * TAKA LEDGER — Editorial utility for Bangladesh seller profit calculations.
 * Keep the interface warm, structured, Bengali-first, and intentionally restrained.
 */
import { Button } from "@/components/ui/button";
import {
  Calculator,
  Check,
  Copy,
  Info,
  Printer,
  RotateCcw,
  Share2,
  TrendingDown,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type FieldKey =
  | "purchaseCost"
  | "sellingPrice"
  | "deliveryCharge"
  | "packagingCost"
  | "adCost"
  | "otherCost"
  | "discount"
  | "refundAllowance"
  | "quantity"
  | "targetMargin";

type FormValues = Record<FieldKey, string>;

const emptyValues: FormValues = {
  purchaseCost: "",
  sellingPrice: "",
  deliveryCharge: "",
  packagingCost: "",
  adCost: "",
  otherCost: "",
  discount: "",
  refundAllowance: "",
  quantity: "1",
  targetMargin: "20",
};

const fieldOrder: FieldKey[] = [
  "purchaseCost",
  "sellingPrice",
  "deliveryCharge",
  "packagingCost",
  "adCost",
  "otherCost",
  "discount",
  "refundAllowance",
  "quantity",
  "targetMargin",
];

const fieldLabels: Record<FieldKey, string> = {
  purchaseCost: "পণ্যের ক্রয়মূল্য",
  sellingPrice: "বিক্রয়মূল্য",
  deliveryCharge: "আপনার দেওয়া ডেলিভারি খরচ",
  packagingCost: "প্যাকেজিং খরচ",
  adCost: "প্রতি অর্ডারে বিজ্ঞাপন খরচ",
  otherCost: "অন্যান্য ব্যবসার খরচ",
  discount: "আপনার দেওয়া ডিসকাউন্ট",
  refundAllowance: "রিটার্ন / রিফান্ড রিজার্ভ",
  quantity: "অর্ডারের সংখ্যা",
  targetMargin: "লক্ষ্য লাভের মার্জিন",
};

function initialValues(): FormValues {
  const params = new URLSearchParams(window.location.search);
  const next = { ...emptyValues };
  fieldOrder.forEach((field) => {
    const value = params.get(field);
    if (value !== null) next[field] = value;
  });
  return next;
}

function safeNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function isInvalid(value: string) {
  if (value.trim() === "") return false;
  const parsed = Number(value);
  return !Number.isFinite(parsed) || parsed < 0;
}

function formatTaka(value: number, compact = false) {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("bn-BD", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: compact ? 0 : 2,
    minimumFractionDigits: 0,
  }).format(safe);
}

function formatPercent(value: number) {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("bn-BD", {
    maximumFractionDigits: 1,
    minimumFractionDigits: 0,
  }).format(safe) + "%";
}

function AdSlot({ label, className = "" }: { label: string; className?: string }) {
  return (
    <aside className={`ad-slot no-print ${className}`} aria-label={`${label} advertisement placement`}>
      <span>সংরক্ষিত বিজ্ঞাপন স্থান</span>
      <small>{label} sponsorship zone</small>
    </aside>
  );
}

function NumberField({
  field,
  value,
  onChange,
  note,
  suffix = "৳",
}: {
  field: FieldKey;
  value: string;
  onChange: (field: FieldKey, value: string) => void;
  note?: string;
  suffix?: string;
}) {
  const invalid = isInvalid(value);
  return (
    <label className="field-row" htmlFor={field}>
      <span className="field-copy">
        <span className="field-label">{fieldLabels[field]}</span>
        {note && <span className="field-note">{note}</span>}
      </span>
      <span className="input-wrap">
        <input
          id={field}
          name={field}
          type="number"
          inputMode="decimal"
          min="0"
          step={field === "quantity" ? "1" : "0.01"}
          value={value}
          placeholder="0"
          aria-invalid={invalid}
          aria-describedby={note ? `${field}-note` : undefined}
          onChange={(event) => onChange(field, event.target.value)}
        />
        <span className="input-suffix" aria-hidden="true">{suffix}</span>
      </span>
      {note && <span id={`${field}-note`} className="sr-only">{note}</span>}
    </label>
  );
}

export default function Home() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [copied, setCopied] = useState(false);

  const numbers = useMemo(() => {
    return fieldOrder.reduce((accumulator, field) => {
      accumulator[field] = safeNumber(values[field]);
      return accumulator;
    }, {} as Record<FieldKey, number>);
  }, [values]);

  const result = useMemo(() => {
    const quantity = numbers.quantity;
    const revenuePerOrder = Math.max(numbers.sellingPrice - numbers.discount, 0);
    const additionalCostPerOrder =
      numbers.deliveryCharge +
      numbers.packagingCost +
      numbers.adCost +
      numbers.otherCost +
      numbers.refundAllowance;
    const totalCostPerOrder = numbers.purchaseCost + additionalCostPerOrder;
    const profitPerOrder = revenuePerOrder - totalCostPerOrder;
    const grossRevenue = numbers.sellingPrice * quantity;
    const totalDiscount = numbers.discount * quantity;
    const revenueFromOrders = revenuePerOrder * quantity;
    const productCost = numbers.purchaseCost * quantity;
    const additionalCost = additionalCostPerOrder * quantity;
    const totalCost = totalCostPerOrder * quantity;
    const totalProfit = profitPerOrder * quantity;
    const margin = revenuePerOrder > 0 ? (profitPerOrder / revenuePerOrder) * 100 : 0;
    const markup = totalCostPerOrder > 0 ? (profitPerOrder / totalCostPerOrder) * 100 : 0;
    const breakEven = totalCostPerOrder + numbers.discount;
    const targetMargin = numbers.targetMargin;
    const minimumSellingPrice =
      targetMargin < 100 ? (totalCostPerOrder + numbers.discount) / (1 - targetMargin / 100) : null;

    return {
      quantity,
      revenuePerOrder,
      additionalCostPerOrder,
      totalCostPerOrder,
      profitPerOrder,
      grossRevenue,
      totalDiscount,
      revenueFromOrders,
      productCost,
      additionalCost,
      totalCost,
      totalProfit,
      margin,
      markup,
      breakEven,
      minimumSellingPrice,
    };
  }, [numbers]);

  const invalidCount = fieldOrder.filter((field) => isInvalid(values[field])).length;
  const hasInputs = ["purchaseCost", "sellingPrice", "deliveryCharge", "packagingCost", "adCost", "otherCost", "discount", "refundAllowance"].some((field) => values[field as FieldKey] !== "");

  useEffect(() => {
    const params = new URLSearchParams();
    fieldOrder.forEach((field) => {
      if (values[field] !== emptyValues[field]) params.set(field, values[field]);
    });
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [values]);

  const updateValue = (field: FieldKey, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const reset = () => {
    setValues(emptyValues);
    toast("সব তথ্য রিসেট করা হয়েছে।");
  };

  const resultText = `লাভখাতা হিসাব\nReal profit per order: ${formatTaka(result.profitPerOrder)}\nProfit margin: ${formatPercent(result.margin)}\nTotal profit (${result.quantity || 0} orders): ${formatTaka(result.totalProfit)}\nBreak-even selling price: ${formatTaka(result.breakEven)}\n${window.location.href}`;

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      toast("হিসাবটি কপি করা হয়েছে।");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("স্বয়ংক্রিয়ভাবে কপি করা যায়নি। ব্রাউজারের কপি কমান্ড ব্যবহার করুন।");
    }
  };

  const shareResult = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "লাভখাতা হিসাব", text: resultText, url: window.location.href });
      } catch {
        // The user dismissed the native share sheet; no further feedback is needed.
      }
      return;
    }
    await copyResult();
  };

  const profitState = result.profitPerOrder < 0 ? "loss" : result.profitPerOrder > 0 ? "profit" : "neutral";

  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#232521]">
      <header className="site-header no-print">
        <div className="page-shell header-inner">
          <a className="brand" href="#calculator" aria-label="লাভখাতা home">
            <img src="/manus-storage/taka-ledger-logo_55b279ad.png" alt="" className="brand-mark" />
            <span>
              <strong>লাভখাতা</strong>
              <small>BD SELLER PROFIT CALCULATOR</small>
            </span>
          </a>
          <div className="header-meta">
            <span className="online-dot" aria-hidden="true" />
            <span>Browser-only. Your numbers stay with you.</span>
          </div>
        </div>
      </header>

      <main>
        <section className="intro-section">
          <div className="page-shell intro-grid">
            <div>
              <p className="eyebrow"><span />Facebook seller toolkit · বাংলাদেশ</p>
              <h1>আপনার আসল লাভ,<br /><em>এক নজরে।</em></h1>
              <p className="intro-copy">
                পণ্যের দাম, ডেলিভারি, বিজ্ঞাপন আর অন্যান্য খরচ যোগ করুন। লাভ, মার্জিন এবং ব্রেক-ইভেন দাম সঙ্গে সঙ্গে দেখুন।
              </p>
            </div>
            <div className="intro-note">
              <Info size={18} aria-hidden="true" />
              <p><strong>আপনার তথ্য আপনার কাছেই।</strong> সব হিসাব এই ব্রাউজারেই হয়। সাইন-আপ বা কাস্টমার তথ্য সংরক্ষণের প্রয়োজন নেই।</p>
            </div>
          </div>
          <div className="paper-divider" aria-hidden="true" />
        </section>

        <div className="page-shell">
          <AdSlot label="Top banner" className="ad-top" />

          <section id="calculator" className="calculator-layout" aria-label="Profit calculator">
            <form className="ledger-form" onSubmit={(event) => event.preventDefault()}>
              <div className="ledger-heading">
                <div>
                  <p className="section-kicker">০১ · তথ্য দিন</p>
                  <h2>আপনার অর্ডারের খরচ</h2>
                </div>
                <Button type="button" variant="ghost" onClick={reset} className="reset-button">
                  <RotateCcw size={15} aria-hidden="true" /> রিসেট
                </Button>
              </div>

              {invalidCount > 0 && (
                <div className="validation-note" role="status">
                  <Info size={16} aria-hidden="true" />
                  ভুল বা ঋণাত্মক {invalidCount}টি সংখ্যা ৳0 ধরা হয়েছে। শূন্য বা তার বেশি পরিমাণ দিন।
                </div>
              )}

              <fieldset className="ledger-section">
                <legend>পণ্য ও বিক্রয়</legend>
                <NumberField field="purchaseCost" value={values.purchaseCost} onChange={updateValue} note="একটি পণ্য কিনতে আপনার আসল খরচ।" />
                <NumberField field="sellingPrice" value={values.sellingPrice} onChange={updateValue} note="ডিসকাউন্টের আগের তালিকাভুক্ত মূল্য।" />
                <NumberField field="discount" value={values.discount} onChange={updateValue} note="প্রতি অর্ডারে আপনার বহন করা ছাড়।" />
              </fieldset>

              <fieldset className="ledger-section">
                <legend>প্রতি অর্ডারের খরচ</legend>
                <NumberField field="deliveryCharge" value={values.deliveryCharge} onChange={updateValue} note="শুধু আপনি যে ডেলিভারি খরচ দেন, সেটি লিখুন।" />
                <NumberField field="packagingCost" value={values.packagingCost} onChange={updateValue} />
                <NumberField field="adCost" value={values.adCost} onChange={updateValue} note="একটি নিশ্চিত অর্ডারের গড় Meta/Facebook বিজ্ঞাপন খরচ।" />
                <NumberField field="otherCost" value={values.otherCost} onChange={updateValue} note="যেমন পেমেন্ট ফি, শ্রম বা প্ল্যাটফর্ম চার্জ।" />
                <NumberField field="refundAllowance" value={values.refundAllowance} onChange={updateValue} note="রিটার্ন, ক্যানসেল বা রিফান্ডের জন্য ঐচ্ছিক রিজার্ভ।" />
              </fieldset>

              <fieldset className="ledger-section ledger-section-last">
                <legend>বিক্রয়ের পরিকল্পনা</legend>
                <NumberField field="quantity" value={values.quantity} onChange={updateValue} suffix="অর্ডার" note="একই ধরনের কতটি অর্ডারের হিসাব চান।" />
                <NumberField field="targetMargin" value={values.targetMargin} onChange={updateValue} suffix="%" note="ন্যূনতম বিক্রয়মূল্য দেখাতে ব্যবহার হবে।" />
              </fieldset>
            </form>

            <aside className="result-statement" aria-live="polite">
              <div className="result-statement-top">
                <div>
                  <p className="section-kicker">০২ · আপনার ফলাফল</p>
                  <h2>লাভের সারাংশ</h2>
                </div>
                <Calculator size={21} aria-hidden="true" />
              </div>

              <div className={`primary-profit ${profitState}`}>
                <span>প্রতি অর্ডারে আসল লাভ</span>
                <strong>{formatTaka(result.profitPerOrder)}</strong>
                <small>{result.profitPerOrder < 0 ? "প্রতিটি অর্ডারে আপনার ক্ষতি হচ্ছে।" : result.profitPerOrder > 0 ? "তালিকাভুক্ত সব খরচ ও ডিসকাউন্ট বাদে।" : "ফল দেখতে বিক্রয়মূল্য ও খরচ লিখুন।"}</small>
              </div>

              <div className="score-grid">
                <div>
                  <span>লাভের মার্জিন</span>
                  <strong>{formatPercent(result.margin)}</strong>
                </div>
                <div>
                  <span>মোট লাভ</span>
                  <strong className={result.totalProfit < 0 ? "text-loss" : ""}>{formatTaka(result.totalProfit, true)}</strong>
                  <small>{result.quantity || 0} অর্ডার</small>
                </div>
              </div>

              <AdSlot label="Result-area" className="ad-result" />

              <div className="key-prices">
                <div>
                  <span>ব্রেক-ইভেন বিক্রয়মূল্য</span>
                  <strong>{formatTaka(result.breakEven)}</strong>
                  <small>সব খরচ তুলতে ন্যূনতম তালিকাভুক্ত মূল্য।</small>
                </div>
                <div>
                  <span>{formatPercent(numbers.targetMargin)} মার্জিনের জন্য ন্যূনতম মূল্য</span>
                  <strong>{result.minimumSellingPrice === null ? "লক্ষ্য 100% এর নিচে দিন" : formatTaka(result.minimumSellingPrice)}</strong>
                  <small>{result.minimumSellingPrice === null ? "বাস্তবসম্মত লাভের মার্জিন বেছে নিন।" : "আপনার ডিসকাউন্ট ও সব খরচসহ।"}</small>
                </div>
              </div>

              <div className="statement-actions no-print">
                <Button type="button" onClick={copyResult} className="action-primary">
                  {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                  {copied ? "কপি হয়েছে" : "হিসাব কপি করুন"}
                </Button>
                <Button type="button" variant="outline" onClick={shareResult} className="action-secondary">
                  <Share2 size={16} aria-hidden="true" /> শেয়ার
                </Button>
                <Button type="button" variant="outline" onClick={() => window.print()} className="action-secondary">
                  <Printer size={16} aria-hidden="true" /> প্রিন্ট
                </Button>
              </div>
            </aside>
          </section>

          <AdSlot label="Horizontal" className="ad-horizontal" />

          <section className="breakdown-section" aria-labelledby="breakdown-title">
            <div className="section-header-row">
              <div>
                <p className="section-kicker">০৩ · হিসাব বুঝুন</p>
                <h2 id="breakdown-title">হিসাবের বিস্তারিত</h2>
              </div>
              {result.totalProfit < 0 && <span className="loss-flag"><TrendingDown size={15} aria-hidden="true" /> ক্ষতি হচ্ছে</span>}
            </div>
            {!hasInputs && <p className="empty-breakdown">উপরে প্রথম পরিমাণটি দিন। সব মোট সঙ্গে সঙ্গে আপডেট হবে।</p>}
            <div className="breakdown-table" role="table" aria-label="Calculation breakdown">
              <div className="breakdown-row breakdown-head" role="row"><span role="columnheader">হিসাব</span><span role="columnheader">প্রতি অর্ডার</span><span role="columnheader">{result.quantity || 0} অর্ডারের জন্য</span></div>
              <div className="breakdown-row" role="row"><span role="cell">মোট বিক্রয় <small>তালিকাভুক্ত মূল্য × অর্ডার</small></span><strong role="cell">{formatTaka(numbers.sellingPrice)}</strong><strong role="cell">{formatTaka(result.grossRevenue)}</strong></div>
              <div className="breakdown-row" role="row"><span role="cell">বাদ: ডিসকাউন্ট <small>ডিসকাউন্ট × অর্ডার</small></span><strong role="cell">− {formatTaka(numbers.discount)}</strong><strong role="cell">− {formatTaka(result.totalDiscount)}</strong></div>
              <div className="breakdown-row revenue-row" role="row"><span role="cell">ডিসকাউন্টের পর আয়</span><strong role="cell">{formatTaka(result.revenuePerOrder)}</strong><strong role="cell">{formatTaka(result.revenueFromOrders)}</strong></div>
              <div className="breakdown-row" role="row"><span role="cell">পণ্যের ক্রয়মূল্য</span><strong role="cell">− {formatTaka(numbers.purchaseCost)}</strong><strong role="cell">− {formatTaka(result.productCost)}</strong></div>
              <div className="breakdown-row" role="row"><span role="cell">অন্যান্য খরচ <small>ডেলিভারি, প্যাকেজিং, বিজ্ঞাপন ও রিফান্ড রিজার্ভ</small></span><strong role="cell">− {formatTaka(result.additionalCostPerOrder)}</strong><strong role="cell">− {formatTaka(result.additionalCost)}</strong></div>
              <div className="breakdown-row total-row" role="row"><span role="cell">আসল লাভ</span><strong role="cell" className={result.profitPerOrder < 0 ? "text-loss" : ""}>{formatTaka(result.profitPerOrder)}</strong><strong role="cell" className={result.totalProfit < 0 ? "text-loss" : ""}>{formatTaka(result.totalProfit)}</strong></div>
            </div>
            <p className="formula-note">লাভের মার্জিন = আসল লাভ ÷ ডিসকাউন্টের পর আয়। মার্কআপ = আসল লাভ ÷ মোট খরচ। আপনার বর্তমান মার্কআপ <strong>{formatPercent(result.markup)}</strong>।</p>
          </section>

          <AdSlot label="In-content" className="ad-content" />

          <section className="guide-grid" aria-label="Calculator guide and frequently asked questions">
            <article className="guide-card">
              <p className="section-kicker">দাম ঠিক করার আগে</p>
              <h2>একবার এগুলো দেখুন</h2>
              <ol>
                <li>পণ্য কিনতে আপনার আসল খরচটি দিন।</li>
                <li>ডেলিভারি, প্যাকেজিং এবং গড় বিজ্ঞাপন খরচ যোগ করুন।</li>
                <li>ক্যানসেল বা রিটার্ন থাকলে একটি রিজার্ভ রাখুন।</li>
                <li>ক্ষতি এড়াতে ব্রেক-ইভেন মূল্যটি দেখে নিন।</li>
              </ol>
            </article>
            <section className="faq-card" aria-labelledby="faq-title">
              <p className="section-kicker">সাধারণ প্রশ্ন</p>
              <h2 id="faq-title">জেনে নিন</h2>
              <details open>
                <summary>প্রতি অর্ডারে আসল লাভ কী?</summary>
                <p>পণ্যের খরচ, ডেলিভারি, প্যাকেজিং, বিজ্ঞাপন, ডিসকাউন্ট, রিটার্ন রিজার্ভ এবং আপনার দেওয়া অন্যান্য খরচ বাদ দেওয়ার পর যে টাকা থাকে।</p>
              </details>
              <details>
                <summary>ব্রেক-ইভেন মূল্য খরচের চেয়ে বেশি কেন?</summary>
                <p>এতে সব তালিকাভুক্ত খরচ ও আপনার ডিসকাউন্ট আছে। তাই ক্ষতি এড়াতে ন্যূনতম কী দাম দেখাতে হবে, তা দেখা যায়।</p>
              </details>
              <details>
                <summary>আমার হিসাব কি কোথাও রাখা হয়?</summary>
                <p>না। হিসাব আপনার ব্রাউজারেই হয়। শেয়ার করার সুবিধার জন্য শুধু লিংকে দেওয়া মানগুলো দেখা যায়।</p>
              </details>
            </section>
          </section>

          <AdSlot label="Bottom" className="ad-bottom" />
        </div>
      </main>

      <footer className="site-footer no-print">
        <div className="page-shell footer-inner">
          <p><strong>লাভখাতা</strong> · বাংলাদেশের অনলাইন ব্যবসার জন্য ব্যবহারিক লাভের ক্যালকুলেটর।</p>
          <p>Facebook seller, home business ও ছোট অনলাইন দোকানের জন্য তৈরি।</p>
        </div>
      </footer>
    </div>
  );
}
