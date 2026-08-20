/**
 * RATE FOLIO — Browser-only Bangladesh land price worksheet.
 * Keep this page practical, light, and transparent: Rate Ink means money; Plot Green means land area.
 */
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  Landmark,
  Plus,
  Printer,
  ReceiptText,
  RotateCcw,
  Ruler,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

/** Centralised working assumptions. Katha and bigha practices can vary by locality. */
const LAND_UNITS = {
  decimal: { label: "Decimal", bangla: "শতক", squareFeet: 435.6 },
  shotok: { label: "Shotok", bangla: "শতক", squareFeet: 435.6 },
  shotangsho: { label: "Shotangsho", bangla: "শতাংশ", squareFeet: 435.6 },
  squareFeet: { label: "Square feet", bangla: "বর্গফুট", squareFeet: 1 },
  katha: { label: "Katha", bangla: "কাঠা", squareFeet: 720 },
  bigha: { label: "Bigha", bangla: "বিঘা", squareFeet: 14400 },
} as const;

type UnitId = keyof typeof LAND_UNITS;
type Parcel = { id: string; name: string; area: string; unit: UnitId; totalPrice: string };
const units = Object.keys(LAND_UNITS) as UnitId[];
const initialParcels: Parcel[] = [
  { id: "parcel-1", name: "Parcel 1", area: "", unit: "decimal", totalPrice: "" },
  { id: "parcel-2", name: "Parcel 2", area: "", unit: "decimal", totalPrice: "" },
];

function safeNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function isInvalid(value: string) {
  if (value.trim() === "") return false;
  const parsed = Number(value);
  return !Number.isFinite(parsed) || parsed < 0;
}

function formatNumber(value: number, maxDigits = 4) {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: maxDigits, minimumFractionDigits: 0 }).format(safe);
}

function formatTaka(value: number) {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: Number.isInteger(safe) ? 0 : 2,
  }).format(safe);
}

function unitLabel(unit: UnitId) {
  return `${LAND_UNITS[unit].label} · ${LAND_UNITS[unit].bangla}`;
}

function toSquareFeet(value: number, unit: UnitId) {
  return value * LAND_UNITS[unit].squareFeet;
}

function fromSquareFeet(value: number, unit: UnitId) {
  return value / LAND_UNITS[unit].squareFeet;
}

function formatArea(value: number, unit: UnitId) {
  return `${formatNumber(value)} ${LAND_UNITS[unit].label}`;
}

function parcelFor(index: number): Parcel {
  return { id: `parcel-${Date.now()}-${index}`, name: `Parcel ${index + 1}`, area: "", unit: "decimal", totalPrice: "" };
}

function UnitSelect({ id, value, onChange }: { id: string; value: UnitId; onChange: (value: UnitId) => void }) {
  return <select id={id} value={value} onChange={(event) => onChange(event.target.value as UnitId)}>{units.map((unit) => <option key={unit} value={unit}>{unitLabel(unit)}</option>)}</select>;
}

function AdReservation({ label, className = "" }: { label: string; className?: string }) {
  return <aside className={`ad-reservation no-print ${className}`} aria-label={`${label} advertisement reservation`}><span>Reserved placement</span><small>{label} sponsorship zone</small></aside>;
}

export default function Home() {
  const [priceArea, setPriceArea] = useState("");
  const [priceUnit, setPriceUnit] = useState<UnitId>("decimal");
  const [ratePerUnit, setRatePerUnit] = useState("");
  const [unitRateArea, setUnitRateArea] = useState("");
  const [unitRateUnit, setUnitRateUnit] = useState<UnitId>("decimal");
  const [knownTotalPrice, setKnownTotalPrice] = useState("");
  const [budget, setBudget] = useState("");
  const [budgetRate, setBudgetRate] = useState("");
  const [budgetUnit, setBudgetUnit] = useState<UnitId>("decimal");
  const [parcels, setParcels] = useState<Parcel[]>(initialParcels);
  const [copied, setCopied] = useState(false);

  const priceAreaValue = safeNumber(priceArea);
  const rateValue = safeNumber(ratePerUnit);
  const estimatedTotal = priceAreaValue * rateValue;
  const pricePerSqFt = rateValue / LAND_UNITS[priceUnit].squareFeet;
  const pricePerDecimal = pricePerSqFt * LAND_UNITS.decimal.squareFeet;

  const unitRateAreaValue = safeNumber(unitRateArea);
  const knownTotalValue = safeNumber(knownTotalPrice);
  const effectiveRate = unitRateAreaValue > 0 ? knownTotalValue / unitRateAreaValue : 0;
  const effectiveSqFtRate = effectiveRate / LAND_UNITS[unitRateUnit].squareFeet;
  const effectiveDecimalRate = effectiveSqFtRate * LAND_UNITS.decimal.squareFeet;

  const budgetValue = safeNumber(budget);
  const budgetRateValue = safeNumber(budgetRate);
  const affordableArea = budgetRateValue > 0 ? budgetValue / budgetRateValue : 0;
  const affordableSqFt = toSquareFeet(affordableArea, budgetUnit);

  const parcelSummary = useMemo(() => {
    const rows = parcels.map((parcel) => {
      const area = safeNumber(parcel.area);
      const totalPrice = safeNumber(parcel.totalPrice);
      const squareFeet = toSquareFeet(area, parcel.unit);
      const effectivePrice = area > 0 ? totalPrice / area : 0;
      const pricePerDecimal = squareFeet > 0 ? (totalPrice / squareFeet) * LAND_UNITS.decimal.squareFeet : 0;
      return { ...parcel, inputArea: parcel.area, inputTotalPrice: parcel.totalPrice, area, totalPrice, squareFeet, effectivePrice, pricePerDecimal };
    });
    const totalSquareFeet = rows.reduce((sum, parcel) => sum + parcel.squareFeet, 0);
    const totalCost = rows.reduce((sum, parcel) => sum + parcel.totalPrice, 0);
    const totalDecimal = fromSquareFeet(totalSquareFeet, "decimal");
    const averageDecimalRate = totalSquareFeet > 0 ? (totalCost / totalSquareFeet) * LAND_UNITS.decimal.squareFeet : 0;
    return { rows, totalSquareFeet, totalCost, totalDecimal, averageDecimalRate };
  }, [parcels]);

  const hasInvalidInput = [priceArea, ratePerUnit, unitRateArea, knownTotalPrice, budget, budgetRate, ...parcels.flatMap((parcel) => [parcel.area, parcel.totalPrice])].some(isInvalid);
  const priceMethodReady = priceAreaValue > 0 && rateValue > 0;
  const unitRateReady = unitRateAreaValue > 0 && knownTotalValue > 0;
  const budgetReady = budgetValue > 0 && budgetRateValue > 0;

  const updateParcel = (id: string, changes: Partial<Parcel>) => setParcels((current) => current.map((parcel) => (parcel.id === id ? { ...parcel, ...changes } : parcel)));
  const addParcel = () => {
    if (parcels.length >= 12) return toast("You can compare up to 12 parcels in one worksheet.");
    setParcels((current) => [...current, parcelFor(current.length)]);
  };
  const removeParcel = (id: string) => {
    if (parcels.length === 1) return toast("Keep at least one parcel in the comparison.");
    setParcels((current) => current.filter((parcel) => parcel.id !== id));
  };
  const resetAll = () => {
    setPriceArea(""); setPriceUnit("decimal"); setRatePerUnit(""); setUnitRateArea(""); setUnitRateUnit("decimal"); setKnownTotalPrice(""); setBudget(""); setBudgetRate(""); setBudgetUnit("decimal"); setParcels(initialParcels); toast("All calculation fields have been reset.");
  };
  const copySummary = async () => {
    const summary = [
      "Jomir Rate — Bangladesh Land Rate Calculator",
      `Estimated total price: ${formatTaka(estimatedTotal)}`,
      `Land area: ${formatArea(priceAreaValue, priceUnit)}`,
      `Rate: ${formatTaka(rateValue)} per ${LAND_UNITS[priceUnit].label}`,
      `Equivalent: ${formatTaka(pricePerDecimal)} per decimal`,
      "Mathematical result only. Not an official land rate, market valuation, legal opinion, or investment advice.",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true); toast("Price summary copied."); window.setTimeout(() => setCopied(false), 1800);
    } catch { toast("Could not copy automatically. Please use your browser’s copy command."); }
  };

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-[#29343d]">
      <header className="site-header no-print"><div className="page-shell header-inner"><a className="brand" href="#rate-calculator" aria-label="Jomir Rate home"><img src="/manus-storage/rate-folio-logo_c5c46f69.png" alt="" className="brand-mark" /><span><strong>জমির রেট</strong><small>BD LAND RATE CALCULATOR</small></span></a><nav className="header-nav" aria-label="Calculator sections"><a href="#rate-calculator">Rate tools</a><a href="#parcel-ledger">Parcel comparison</a></nav></div></header>

      <main>
        <section className="intro-section"><div className="page-shell intro-grid"><div><p className="eyebrow"><span />Bangladesh land price worksheet</p><h1>Check the arithmetic<br /><em>before you compare the land.</em></h1><p className="intro-copy">Calculate a total land price, work out a unit rate from a known cost, check what a budget can afford, and compare parcels in one transparent worksheet.</p></div><div className="intro-note"><Landmark size={19} aria-hidden="true" /><p><strong>Price result only.</strong> This is a mathematical calculator—not a market valuation, official rate source, investment recommendation, survey, or legal record.</p></div></div><div className="folio-divider" aria-hidden="true" /></section>

        <div className="page-shell">
          <AdReservation label="Top banner" className="ad-top" />
          <section id="rate-calculator" className="rate-layout" aria-labelledby="rate-title">
            <div className="calculation-desk">
              <div className="section-heading"><div><p className="section-kicker">01 · Price and area</p><h2 id="rate-title">Land rate calculations</h2></div><Button type="button" variant="ghost" onClick={resetAll} className="reset-button"><RotateCcw size={15} aria-hidden="true" /> Reset all</Button></div>
              {hasInvalidInput && <div className="validation-note" role="status"><AlertTriangle size={16} aria-hidden="true" />Negative or invalid values are treated as 0. Enter a positive land area and price to calculate a result.</div>}
              <div className="tool-stack">
                <article className="tool-note" data-folio="Folio A · total land price"><div className="tool-note-heading"><span className="note-index">A</span><div><h3>Find the total land price</h3><p>Enter the area and the price for one selected unit.</p></div></div><div className="input-grid triple-grid"><label className="field-label-wrap" htmlFor="price-area"><span>Land area</span><input id="price-area" className="numeric-input area-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 10" value={priceArea} onChange={(event) => setPriceArea(event.target.value)} aria-invalid={isInvalid(priceArea)} /></label><label className="field-label-wrap" htmlFor="price-unit"><span>Land unit</span><UnitSelect id="price-unit" value={priceUnit} onChange={setPriceUnit} /></label><label className="field-label-wrap" htmlFor="rate-per-unit"><span>Price per {LAND_UNITS[priceUnit].label}</span><div className="currency-input"><input id="rate-per-unit" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 500000" value={ratePerUnit} onChange={(event) => setRatePerUnit(event.target.value)} aria-invalid={isInvalid(ratePerUnit)} /><b>৳</b></div></label></div><div className="inline-result rate-result" aria-live="polite"><span>Estimated total land price</span><strong>{formatTaka(estimatedTotal)}</strong><small>{priceMethodReady ? `${formatArea(priceAreaValue, priceUnit)} × ${formatTaka(rateValue)} per ${LAND_UNITS[priceUnit].label}` : "Enter a land area and a price per unit to calculate."}</small></div></article>
                <article className="tool-note" data-folio="Folio B · known total price"><div className="tool-note-heading"><span className="note-index">B</span><div><h3>Find the effective price per unit</h3><p>Start with total land area and a known total price.</p></div></div><div className="input-grid triple-grid"><label className="field-label-wrap" htmlFor="known-area"><span>Total land area</span><input id="known-area" className="numeric-input area-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 10" value={unitRateArea} onChange={(event) => setUnitRateArea(event.target.value)} aria-invalid={isInvalid(unitRateArea)} /></label><label className="field-label-wrap" htmlFor="known-unit"><span>Land unit</span><UnitSelect id="known-unit" value={unitRateUnit} onChange={setUnitRateUnit} /></label><label className="field-label-wrap" htmlFor="known-total"><span>Total land price</span><div className="currency-input"><input id="known-total" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 5000000" value={knownTotalPrice} onChange={(event) => setKnownTotalPrice(event.target.value)} aria-invalid={isInvalid(knownTotalPrice)} /><b>৳</b></div></label></div><div className="inline-result rate-result" aria-live="polite"><span>Price per {LAND_UNITS[unitRateUnit].label}</span><strong>{formatTaka(effectiveRate)}</strong><small>{unitRateReady ? `${formatTaka(knownTotalValue)} ÷ ${formatArea(unitRateAreaValue, unitRateUnit)}` : "Enter total land area and total price to calculate the unit rate."}</small></div></article>
                <article className="tool-note plot-note" data-folio="Folio C · budget capacity"><div className="tool-note-heading"><span className="note-index">C</span><div><h3>Find land area from your budget</h3><p>Estimate the maximum area affordable at a stated unit rate.</p></div></div><div className="input-grid triple-grid"><label className="field-label-wrap" htmlFor="budget"><span>Total budget</span><div className="currency-input"><input id="budget" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 1000000" value={budget} onChange={(event) => setBudget(event.target.value)} aria-invalid={isInvalid(budget)} /><b>৳</b></div></label><label className="field-label-wrap" htmlFor="budget-unit"><span>Budget unit</span><UnitSelect id="budget-unit" value={budgetUnit} onChange={setBudgetUnit} /></label><label className="field-label-wrap" htmlFor="budget-rate"><span>Price per {LAND_UNITS[budgetUnit].label}</span><div className="currency-input"><input id="budget-rate" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 500000" value={budgetRate} onChange={(event) => setBudgetRate(event.target.value)} aria-invalid={isInvalid(budgetRate)} /><b>৳</b></div></label></div><div className="inline-result area-result" aria-live="polite"><span>Affordable land area</span><strong>{formatArea(affordableArea, budgetUnit)}</strong><small>{budgetReady ? `${formatTaka(budgetValue)} ÷ ${formatTaka(budgetRateValue)} per ${LAND_UNITS[budgetUnit].label} · ${formatNumber(affordableSqFt, 2)} sq ft` : "Enter a total budget and a price per unit to calculate affordable land."}</small></div></article>
              </div>
            </div>

            <aside className="rate-statement" aria-live="polite"><div className="statement-heading"><div><p className="section-kicker">Live price statement</p><h2>Rate record</h2></div><ReceiptText size={21} aria-hidden="true" /></div><div className="statement-primary"><span>Estimated total land price</span><strong>{formatTaka(estimatedTotal)}</strong><small>{priceMethodReady ? "Based on the area and unit rate entered in Folio A." : "The total appears here as you add a land area and unit price."}</small></div><div className="statement-facts"><div><span>Rate per decimal</span><strong>{formatTaka(pricePerDecimal)}</strong></div><div><span>Rate per sq ft</span><strong>{formatTaka(pricePerSqFt)}</strong></div></div><div className="calculation-trace"><span>Calculation trace</span><p>{formatNumber(priceAreaValue)} {LAND_UNITS[priceUnit].label} × {formatTaka(rateValue)} = <strong>{formatTaka(estimatedTotal)}</strong></p></div><AdReservation label="Calculator-side" className="ad-side" /><div className="statement-actions no-print"><Button type="button" onClick={copySummary} className="action-primary">{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? "Copied" : "Copy price summary"}</Button><Button type="button" variant="outline" onClick={() => window.print()} className="action-secondary"><Printer size={16} aria-hidden="true" /> Print</Button></div></aside>
          </section>

          <AdReservation label="Between calculator sections" className="ad-content" />
          <section id="parcel-ledger" className="parcel-section" data-folio="Folio D · parcel ledger" aria-labelledby="parcel-title"><div className="section-heading"><div><p className="section-kicker">02 · Multiple parcels</p><h2 id="parcel-title">Compare a parcel list</h2></div><p className="section-intro">Enter each parcel’s area and total price. The folio converts every area to a common base before calculating combined totals and a weighted average rate.</p></div><div className="parcel-table" role="table" aria-label="Multiple land parcel comparison"><div className="parcel-head" role="row"><span role="columnheader">Parcel</span><span role="columnheader">Area</span><span role="columnheader">Unit</span><span role="columnheader">Total price</span><span role="columnheader">Effective rate</span><span aria-hidden="true" /></div>{parcelSummary.rows.map((parcel, index) => <div className="parcel-row" role="row" key={parcel.id}><label className="parcel-name" htmlFor={`parcel-name-${parcel.id}`}><span className="sr-only">Parcel {index + 1} name</span><input id={`parcel-name-${parcel.id}`} type="text" value={parcel.name} onChange={(event) => updateParcel(parcel.id, { name: event.target.value })} placeholder={`Parcel ${index + 1}`} /></label><label className="parcel-area" htmlFor={`parcel-area-${parcel.id}`}><span className="sr-only">{parcel.name || `Parcel ${index + 1}`} area</span><input id={`parcel-area-${parcel.id}`} type="number" min="0" step="any" inputMode="decimal" value={parcel.inputArea} onChange={(event) => updateParcel(parcel.id, { area: event.target.value })} placeholder="0" aria-invalid={isInvalid(parcel.inputArea)} /></label><label className="parcel-unit" htmlFor={`parcel-unit-${parcel.id}`}><span className="sr-only">{parcel.name || `Parcel ${index + 1}`} unit</span><UnitSelect id={`parcel-unit-${parcel.id}`} value={parcel.unit} onChange={(unit) => updateParcel(parcel.id, { unit })} /></label><label className="parcel-price" htmlFor={`parcel-price-${parcel.id}`}><span className="sr-only">{parcel.name || `Parcel ${index + 1}`} total price</span><div className="currency-input"><input id={`parcel-price-${parcel.id}`} type="number" min="0" step="any" inputMode="decimal" value={parcel.inputTotalPrice} onChange={(event) => updateParcel(parcel.id, { totalPrice: event.target.value })} placeholder="0" aria-invalid={isInvalid(parcel.inputTotalPrice)} /><b>৳</b></div></label><output className="parcel-rate">{formatTaka(parcel.effectivePrice)}<small>per {LAND_UNITS[parcel.unit].label}</small></output><button type="button" className="remove-parcel no-print" onClick={() => removeParcel(parcel.id)} aria-label={`Remove ${parcel.name || `parcel ${index + 1}`}`}><Trash2 size={15} aria-hidden="true" /></button></div>)}</div><button type="button" className="add-parcel no-print" onClick={addParcel}><Plus size={16} aria-hidden="true" /> Add another parcel</button><div className="parcel-summary"><div><span>Combined land area · জমির পরিমাণ</span><strong>{formatNumber(parcelSummary.totalDecimal)} decimal</strong><small>{formatNumber(parcelSummary.totalSquareFeet, 2)} square feet in total</small></div><div><span>Combined land cost · মোট দাম</span><strong>{formatTaka(parcelSummary.totalCost)}</strong><small>Sum of the entered parcel prices</small></div><div><span>Average effective price</span><strong>{formatTaka(parcelSummary.averageDecimalRate)} / decimal</strong><small>Weighted by parcel area, not a market rate</small></div></div></section>

          <AdReservation label="Supporting-content break" className="ad-mid" />
          <section className="reference-section" data-folio="Folio E · record notes" aria-label="Land rate calculator disclaimers and commonly asked questions"><article className="disclaimer-card"><p className="section-kicker">Important limitation</p><h2>Calculation is not valuation.</h2><p>জমির রেট only performs arithmetic from the values you enter. It does not provide official property valuation, legal advice, government land rates, market-rate verification, survey measurement, deed or title advice, or investment advice. Check official records, local practice, and qualified professional advice before making a property decision.</p></article><section className="faq-card" aria-labelledby="faq-title"><p className="section-kicker">FAQ</p><h2 id="faq-title">Using the worksheet</h2><details open><summary>Is the result a current market price?</summary><p>No. It is a mathematical result based entirely on your entered area and price. The calculator does not fetch, verify, or predict market data.</p></details><details><summary>Why does the result show price per decimal?</summary><p>Decimal is a familiar comparison basis in Bangladesh. The calculator converts through square feet so parcels entered in different units can be compared consistently.</p></details><details><summary>Can katha and bigha be different locally?</summary><p>Yes. The worksheet uses its stated working assumptions. Confirm the locally agreed katha and bigha basis before relying on any conversion.</p></details></section></section>
          <AdReservation label="Bottom banner" className="ad-bottom" />
        </div>
      </main>
      <footer className="site-footer no-print"><div className="page-shell footer-inner"><p><strong>জমির রেট</strong> · Bangladesh land price calculator and parcel comparison worksheet.</p><p>Mathematical result only. Not a valuation or official land-rate source.</p></div></footer>
    </div>
  );
}
