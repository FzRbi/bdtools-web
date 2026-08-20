/**
 * BDTOOLS REGISTRY — Shared utility suite structure.
 * Registry Green #176B3A signals the active tool and primary result; unbuilt tools are explicitly marked as planned.
 */
import { Button } from "@/components/ui/button";
import {
  Calculator,
  Check,
  ChevronDown,
  CircleDollarSign,
  Copy,
  Home as HomeIcon,
  Landmark,
  Percent,
  ReceiptText,
  Scale,
  SlidersHorizontal,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { calculateLoanEstimate } from "@/lib/loanMath";

type Tool = { name: string; description: string; category: string; icon: typeof Calculator; active?: boolean };
type DurationUnit = "years" | "months";

const tools: Tool[] = [
  { name: "BDTools Seller Profit", description: "Estimate order profit, margin, and break-even price.", category: "Commerce", icon: CircleDollarSign },
  { name: "Land Share", description: "Split land area by owner percentage or fraction.", category: "Property", icon: HomeIcon },
  { name: "Land Rate", description: "Compare land price, unit rate, and parcel cost.", category: "Property", icon: Landmark },
  { name: "Age", description: "Calculate age, birthdays, and date differences.", category: "Personal", icon: Calculator },
  { name: "Loan EMI", description: "Estimate EMI, interest, repayment, and schedule.", category: "Finance", icon: WalletCards, active: true },
  { name: "GPA", description: "Calculate grade points and overall GPA.", category: "Education", icon: Calculator },
  { name: "Salary", description: "Estimate salary, allowances, and deductions.", category: "Work", icon: ReceiptText },
  { name: "Discount", description: "Check sale price, savings, and percentage off.", category: "Shopping", icon: Percent },
];

function positive(value: string) { const parsed = Number(value); return Number.isFinite(parsed) && parsed > 0 ? parsed : 0; }
function nonNegative(value: string) { const parsed = Number(value); return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0; }
function invalid(value: string) { if (value.trim() === "") return false; const parsed = Number(value); return !Number.isFinite(parsed) || parsed < 0; }
function formatMoney(value: number) { const safe = Number.isFinite(value) ? value : 0; return new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(safe) ? 0 : 2 }).format(safe); }
function formatNumber(value: number, digits = 2) { return new Intl.NumberFormat("en-BD", { maximumFractionDigits: digits }).format(Number.isFinite(value) ? value : 0); }

function AdSlot({ label, className = "" }: { label: string; className?: string }) {
  return <aside className={`ad-slot no-print ${className}`} aria-label={`${label} advertisement reservation`}><span>Reserved placement</span><small>{label} sponsorship zone</small></aside>;
}

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  const openTool = () => {
    if (tool.active) document.getElementById("loan-emi")?.scrollIntoView({ behavior: "smooth", block: "start" });
    else toast(`${tool.name} is listed in the BDTools directory and will be added as a dedicated calculator.`);
  };
  return <button type="button" className={`tool-card ${tool.active ? "active" : ""}`} data-registry={tool.active ? "Active record" : "Planned record"} onClick={openTool} aria-label={tool.active ? `Open ${tool.name} Calculator` : `${tool.name} is planned`}><span className="tool-card-icon"><Icon size={18} aria-hidden="true" /></span><span className="tool-card-category">{tool.category}</span><strong>{tool.name} Calculator</strong><small>{tool.description}</small><span className="tool-card-status">{tool.active ? "Available now" : "Planned tool"}</span></button>;
}

function MoneyInput({ id, label, value, onChange, placeholder, invalidState, helper }: { id: string; label: string; value: string; onChange: (value: string) => void; placeholder: string; invalidState?: boolean; helper?: string }) {
  return <label className="field" htmlFor={id}><span>{label}</span><div className="money-input"><b>৳</b><input id={id} type="number" min="0" step="any" inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-invalid={invalidState} /></div>{helper && <small>{helper}</small>}</label>;
}

export default function Home() {
  const [loanAmount, setLoanAmount] = useState("");
  const [annualRate, setAnnualRate] = useState("");
  const [duration, setDuration] = useState("");
  const [durationUnit, setDurationUnit] = useState<DurationUnit>("years");
  const [downPayment, setDownPayment] = useState("");
  const [processingFee, setProcessingFee] = useState("");
  const [copied, setCopied] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const isFocusedLoanRoute = window.location.pathname === "/loan-emi";

  useEffect(() => {
    const sectionId = window.location.pathname === "/loan-emi" ? "loan-emi" : window.location.pathname === "/tools" ? "all-tools" : "";
    if (!sectionId) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const loan = positive(loanAmount);
  const rate = nonNegative(annualRate);
  const durationValue = positive(duration);
  const down = nonNegative(downPayment);
  const fee = nonNegative(processingFee);
  const durationMonths = Number.isInteger(durationValue) ? (durationUnit === "years" ? durationValue * 12 : durationValue) : 0;
  const hasInputError = [loanAmount, annualRate, duration, downPayment, processingFee].some(invalid) || (duration !== "" && (!Number.isInteger(durationValue) || durationValue <= 0)) || down > loan;
  const estimate = useMemo(() => calculateLoanEstimate({ loanAmount: loan, annualInterestRate: rate, durationMonths, downPayment: down, processingFee: fee }), [loan, rate, durationMonths, down, fee]);
  const categories = ["All", ...Array.from(new Set(tools.map((tool) => tool.category)))];
  const visibleTools = selectedCategory === "All" ? tools : tools.filter((tool) => tool.category === selectedCategory);

  const applyExample = () => { setLoanAmount("500000"); setAnnualRate("12.5"); setDuration("3"); setDurationUnit("years"); setDownPayment("50000"); setProcessingFee("5000"); toast("Example values loaded. They are illustrative only, not a lender quote."); };
  const reset = () => { setLoanAmount(""); setAnnualRate(""); setDuration(""); setDurationUnit("years"); setDownPayment(""); setProcessingFee(""); toast("Loan inputs reset."); };
  const setQuickTerm = (months: number) => { setDuration(String(months)); setDurationUnit("months"); toast(`Loan duration set to ${months} months.`); };
  const isQuickTermActive = (months: number) => durationUnit === "months" ? durationValue === months : durationValue === months / 12;
  const copySummary = async () => { const summary = ["BDTools · Loan EMI Calculator", `Estimated monthly EMI: ${formatMoney(estimate?.monthlyPayment ?? 0)}`, `Financed principal: ${formatMoney(estimate?.financedAmount ?? 0)}`, `Estimated interest: ${formatMoney(estimate?.totalInterest ?? 0)}`, `Estimated total repayment: ${formatMoney(estimate?.totalRepayment ?? 0)}`, "Estimate only. Actual lender terms and payments may differ."].join("\n"); try { await navigator.clipboard.writeText(summary); setCopied(true); toast("Loan estimate copied."); window.setTimeout(() => setCopied(false), 1800); } catch { toast("Could not copy automatically. Please use your browser’s copy command."); } };

  return <div className="bdtools-app">
    <header className="site-header no-print"><div className="shell header-inner"><a href="/" className="brand" aria-label="BDTools home"><span className="brand-mark"><Calculator size={20} aria-hidden="true" /></span><span><strong>BDTools</strong><small>BANGLADESH UTILITY CALCULATORS</small></span></a><nav className="header-nav" aria-label="BDTools navigation"><a href="/tools">All tools</a><a href="/loan-emi">Loan EMI</a><a href="#faq">FAQ</a></nav></div></header>
    <main id="top">
      {isFocusedLoanRoute ? <section className="tool-route-intro"><div className="shell focus-route-layout"><div><p className="kicker">BDTools record · Finance 01</p><h1>Loan EMI <span>calculation record.</span></h1><p>Enter loan terms, review the estimated monthly payment, then open the repayment ledger only if you need month-by-month figures.</p></div><div className="route-status"><span>Active tool</span><strong>Loan EMI Calculator</strong><small>Local calculation · no account required</small></div></div></section> : <section className="page-intro"><div className="shell intro-layout"><div><p className="kicker">Bangladesh utility calculators</p><h1>Bangladesh utility <span>calculator registry.</span></h1><p>Browse the directory first, open a working calculator, and inspect every result in the same clear BDTools record format.</p></div><div className="intro-note"><Sparkles size={18} aria-hidden="true" /><p><strong>Registry standard.</strong> Every active tool uses the same form, result, breakdown, and limitation sequence.</p></div></div></section>}
      <div className="shell">
        {!isFocusedLoanRoute && <><section id="all-tools" className="tool-directory" aria-labelledby="directory-title"><div className="section-heading"><div><p className="kicker">Tool directory</p><h2 id="directory-title">Find a calculator</h2></div><p>{visibleTools.length} tool{visibleTools.length === 1 ? "" : "s"} shown. Active tools open directly; planned entries are clearly labelled.</p></div><div className="directory-controls no-print" aria-label="Filter tools by category"><span><SlidersHorizontal size={15} aria-hidden="true" /> Filter tools</span><div>{categories.map((category) => <button type="button" key={category} className={selectedCategory === category ? "selected" : ""} aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)}>{category}</button>)}</div></div><div className="directory-grid">{visibleTools.map((tool) => <ToolCard key={tool.name} tool={tool} />)}{selectedCategory === "All" && <button type="button" className="tool-card more-card" onClick={() => toast("More BDTools utilities can be added to this registry as dedicated calculators.")}><span className="tool-card-icon"><Sparkles size={18} aria-hidden="true" /></span><span className="tool-card-category">Directory</span><strong>More tools…</strong><small>Future tools will use this same clear calculation structure.</small><span className="tool-card-status">Explore roadmap</span></button>}</div></section><AdSlot label="Top banner" className="ad-banner" /></>}
        <section id="loan-emi" className={`active-tool ${isFocusedLoanRoute ? "focused-tool" : ""}`} aria-labelledby="loan-title"><div className="section-heading active-heading"><div>{isFocusedLoanRoute ? <><p className="kicker">Step 01 · Loan entry and payment estimate</p><h2 id="loan-title">Enter loan terms</h2><p>Results update automatically as you enter valid loan details. Review the payment summary alongside the form.</p></> : <><p className="kicker">Finance tool · active calculator</p><h2 id="loan-title">Bangladesh Loan EMI Calculator</h2><p>Estimate a monthly loan payment using standard reducing-balance loan mathematics. This is an estimate only—not a bank offer, interest-rate quote, or approval decision.</p></>}</div><div className="heading-actions no-print"><button type="button" className="text-button" onClick={applyExample}>Load example</button><button type="button" className="text-button" onClick={reset}>Reset</button></div></div>
          <div className="tool-layout"><section className="calculator-panel" aria-label="Loan EMI calculator form"><div className="panel-heading"><span className="step">1</span><div><h3>Loan details</h3><p>Enter your own figures. Processing fee is included in total cost, not added to the financed balance.</p></div></div><div className="form-grid"><MoneyInput id="loan" label="Loan amount" value={loanAmount} onChange={setLoanAmount} placeholder="e.g. 500000" invalidState={invalid(loanAmount)} /><label className="field" htmlFor="rate"><span>Annual interest rate</span><div className="suffix-input"><input id="rate" type="number" min="0" step="any" inputMode="decimal" value={annualRate} onChange={(event) => setAnnualRate(event.target.value)} placeholder="e.g. 12.5" aria-invalid={invalid(annualRate)} /><b>%</b></div></label><label className="field" htmlFor="duration"><span>Loan duration</span><input id="duration" type="number" min="1" step="1" inputMode="numeric" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="e.g. 3" aria-invalid={duration !== "" && (!Number.isInteger(durationValue) || durationValue <= 0)} /></label><label className="field" htmlFor="duration-unit"><span>Duration unit</span><select id="duration-unit" value={durationUnit} onChange={(event) => setDurationUnit(event.target.value as DurationUnit)}><option value="years">Years</option><option value="months">Months</option></select></label><MoneyInput id="down-payment" label="Optional down payment" value={downPayment} onChange={setDownPayment} placeholder="e.g. 50000" invalidState={invalid(downPayment) || down > loan} /><MoneyInput id="fee" label="Optional processing fee" value={processingFee} onChange={setProcessingFee} placeholder="e.g. 5000" invalidState={invalid(processingFee)} /></div><div className="quick-terms no-print"><span>Quick duration</span><button type="button" className={isQuickTermActive(12) ? "selected" : ""} aria-pressed={isQuickTermActive(12)} onClick={() => setQuickTerm(12)}>12 months</button><button type="button" className={isQuickTermActive(36) ? "selected" : ""} aria-pressed={isQuickTermActive(36)} onClick={() => setQuickTerm(36)}>3 years</button><button type="button" className={isQuickTermActive(60) ? "selected" : ""} aria-pressed={isQuickTermActive(60)} onClick={() => setQuickTerm(60)}>5 years</button></div>{hasInputError && <div className="notice notice-warning" role="status"><span>Check the loan inputs: use non-negative values, a positive whole-number duration, and a down payment no greater than the loan amount.</span></div>}<div className="formula-note"><span>Standard repayment formula</span><p>{estimate ? rate === 0 ? `0% interest: ${formatMoney(estimate.financedAmount)} ÷ ${estimate.totalPayments} monthly payments.` : "EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), using financed amount P, monthly rate r, and payment count n." : "Add a loan amount, annual rate, and duration to generate the standard monthly-payment estimate."}</p></div></section>
            <aside className="result-panel" aria-live="polite"><div className="panel-heading"><span className="step">2</span><div><h3>Payment result</h3><p>Repayment estimate in Bangladeshi Taka.</p></div></div><div className="main-result"><span>Estimated monthly EMI</span><strong>{formatMoney(estimate?.monthlyPayment ?? 0)}</strong><small>{estimate ? `${formatNumber(estimate.totalPayments, 0)} monthly payments at ${formatNumber(rate)}% annual interest.` : "Enter valid loan details to calculate."}</small></div><div className="result-triad"><div><span>Principal</span><strong>{formatMoney(estimate?.financedAmount ?? 0)}</strong></div><div><span>Interest</span><strong>{formatMoney(estimate?.totalInterest ?? 0)}</strong></div><div><span>Total repayment</span><strong>{formatMoney(estimate?.totalRepayment ?? 0)}</strong></div></div><div className="result-breakdown"><div><span>Processing fee</span><b>{formatMoney(fee)}</b></div><div><span>Total cost incl. fee</span><b>{formatMoney(estimate?.totalCostWithFee ?? 0)}</b></div><div><span>Monthly interest rate</span><b>{estimate ? `${formatNumber(estimate.monthlyRate * 100, 4)}%` : "—"}</b></div></div><div className="result-actions no-print"><Button type="button" onClick={copySummary} disabled={!estimate}>{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? "Copied" : "Copy result"}</Button><Button type="button" variant="outline" onClick={() => window.print()}><ReceiptText size={16} aria-hidden="true" /> Print</Button></div></aside></div></section>
        <AdSlot label="Between calculator and schedule" className="ad-large" />
        <section className="breakdown-section" aria-labelledby="breakdown-title"><div className="section-heading"><div><p className="kicker">Calculation breakdown</p><h2 id="breakdown-title">Payment schedule</h2></div><p>Open the ledger only when you need detailed month-by-month figures. The initial calculator stays focused on the monthly payment and repayment totals.</p></div>{estimate ? <details className="schedule"><summary><span><ChevronDown size={18} aria-hidden="true" /> View full amortization schedule</span><small>{formatNumber(estimate.totalPayments, 0)} monthly payments</small></summary><div className="table-scroll"><table><thead><tr><th>Payment</th><th>Opening balance</th><th>Monthly payment</th><th>Principal</th><th>Interest</th><th>Remaining balance</th></tr></thead><tbody>{estimate.schedule.map((row) => <tr key={row.paymentNumber}><td>{row.paymentNumber}</td><td>{formatMoney(row.openingBalance)}</td><td>{formatMoney(row.monthlyPayment)}</td><td className="principal-value">{formatMoney(row.principalPortion)}</td><td>{formatMoney(row.interestPortion)}</td><td>{formatMoney(row.remainingBalance)}</td></tr>)}</tbody></table></div></details> : <div className="schedule-unavailable" role="status">Add valid loan terms above to generate the monthly repayment ledger.</div>}</section>
        <AdSlot label="In-content banner" />
        <section className="related-tools" aria-labelledby="related-title"><div className="section-heading"><div><p className="kicker">Related tools</p><h2 id="related-title">Continue with another calculation</h2></div></div><div className="related-grid">{tools.filter((tool) => tool.name !== "Loan EMI").slice(0, 4).map((tool) => <ToolCard key={tool.name} tool={tool} />)}</div></section>
        <section className="seo-content" aria-labelledby="content-title"><div><p className="kicker">About this tool</p><h2 id="content-title">How the Loan EMI Calculator works</h2></div><div><p>BDTools uses the standard reducing-balance EMI formula to estimate a fixed monthly repayment from your entered loan amount, interest rate, and duration. A down payment reduces the financed principal; a processing fee is shown separately in the total cost.</p><p>Actual loan payments can differ because lenders may apply rate changes, insurance, taxes, different fee treatment, repayment dates, rounding, or other product-specific terms. Use this worksheet to understand the mathematics before comparing official terms.</p></div></section>
        <section id="faq" className="faq" aria-labelledby="faq-title"><div><p className="kicker">FAQ</p><h2 id="faq-title">Loan EMI questions</h2></div><div><details open><summary>How does 0% interest work?</summary><p>At 0% interest, the financed principal is divided equally by the total number of monthly payments.</p></details><details><summary>Does a processing fee change the EMI here?</summary><p>BDTools presents the fee separately in total cost. A lender may instead deduct, finance, or collect fees differently.</p></details><details><summary>Are these bank-approved terms?</summary><p>No. This is a local mathematical estimate only. It does not provide a bank rate, approval, or official repayment schedule.</p></details></div></section>
        <AdSlot label="Bottom banner" className="ad-banner" />
      </div>
    </main>
    <footer className="site-footer"><div className="shell footer-inner"><p><strong>BDTools</strong> · Practical Bangladesh utility calculators.</p><p>Working tools are local browser calculations. Verify official terms separately.</p></div></footer>
  </div>;
}
