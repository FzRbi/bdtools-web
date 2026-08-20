/**
 * REGISTRY FIELDBOOK — Bangladesh land share calculator.
 * Preserve the precise, light, cartographic fieldbook visual language in this page.
 */
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  MapPinned,
  Plus,
  Printer,
  RotateCcw,
  Ruler,
  Scale,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

/** Common working values used by this calculator. Local practice can vary, especially for katha and bigha. */
const LAND_UNITS = {
  decimal: { label: "Decimal", bangla: "শতক", squareFeet: 435.6 },
  shotok: { label: "Shotok", bangla: "শতক", squareFeet: 435.6 },
  shotangsho: { label: "Shotangsho", bangla: "শতাংশ", squareFeet: 435.6 },
  squareFeet: { label: "Square feet", bangla: "বর্গফুট", squareFeet: 1 },
  katha: { label: "Katha", bangla: "কাঠা", squareFeet: 720 },
  bigha: { label: "Bigha", bangla: "বিঘা", squareFeet: 14400 },
} as const;

type UnitId = keyof typeof LAND_UNITS;
type Owner = { id: string; name: string; percentage: string };

const unitIds = Object.keys(LAND_UNITS) as UnitId[];
const defaultOwners: Owner[] = [
  { id: "owner-1", name: "Owner 1", percentage: "" },
  { id: "owner-2", name: "Owner 2", percentage: "" },
];

function safeNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function isInvalidNumber(value: string) {
  if (value.trim() === "") return false;
  const parsed = Number(value);
  return !Number.isFinite(parsed) || parsed < 0;
}

function formatNumber(value: number, maxDigits = 4) {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: 0,
  }).format(safe);
}

function unitLabel(unit: UnitId) {
  return `${LAND_UNITS[unit].label} · ${LAND_UNITS[unit].bangla}`;
}

function formatArea(value: number, unit: UnitId) {
  return `${formatNumber(value)} ${LAND_UNITS[unit].label}`;
}

function toSquareFeet(value: number, unit: UnitId) {
  return value * LAND_UNITS[unit].squareFeet;
}

function fromSquareFeet(value: number, unit: UnitId) {
  return value / LAND_UNITS[unit].squareFeet;
}

function makeOwner(index: number): Owner {
  return { id: `owner-${Date.now()}-${index}`, name: `Owner ${index + 1}`, percentage: "" };
}

function UnitSelect({
  value,
  onChange,
  id,
}: {
  value: UnitId;
  onChange: (unit: UnitId) => void;
  id: string;
}) {
  return (
    <select id={id} value={value} onChange={(event) => onChange(event.target.value as UnitId)}>
      {unitIds.map((unit) => (
        <option key={unit} value={unit}>{unitLabel(unit)}</option>
      ))}
    </select>
  );
}

function AdReservation({ label, className = "" }: { label: string; className?: string }) {
  return (
    <aside className={`ad-reservation no-print ${className}`} aria-label={`${label} advertisement reservation`}>
      <span>Reserved placement</span>
      <small>{label} sponsorship zone</small>
    </aside>
  );
}

export default function Home() {
  const [totalLand, setTotalLand] = useState("");
  const [landUnit, setLandUnit] = useState<UnitId>("decimal");
  const [owners, setOwners] = useState<Owner[]>(defaultOwners);
  const [directLand, setDirectLand] = useState("");
  const [directUnit, setDirectUnit] = useState<UnitId>("decimal");
  const [directPercent, setDirectPercent] = useState("");
  const [fractionLand, setFractionLand] = useState("");
  const [fractionUnit, setFractionUnit] = useState<UnitId>("decimal");
  const [numerator, setNumerator] = useState("1");
  const [denominator, setDenominator] = useState("2");
  const [converterValue, setConverterValue] = useState("");
  const [convertFrom, setConvertFrom] = useState<UnitId>("decimal");
  const [convertTo, setConvertTo] = useState<UnitId>("katha");
  const [copied, setCopied] = useState(false);

  const totalLandValue = safeNumber(totalLand);
  const directLandValue = safeNumber(directLand);
  const directPercentValue = safeNumber(directPercent);
  const fractionLandValue = safeNumber(fractionLand);
  const numeratorValue = safeNumber(numerator);
  const denominatorValue = safeNumber(denominator);
  const converterNumber = safeNumber(converterValue);

  const allocation = useMemo(() => {
    const totalPercentage = owners.reduce((sum, owner) => sum + safeNumber(owner.percentage), 0);
    const ownerRows = owners.map((owner) => {
      const percentage = safeNumber(owner.percentage);
      const amount = totalLandValue * (percentage / 100);
      return { ...owner, inputPercentage: owner.percentage, percentage, amount, squareFeet: toSquareFeet(amount, landUnit) };
    });
    const totalAllocated = totalLandValue * (totalPercentage / 100);
    const unallocated = Math.max(totalLandValue - totalAllocated, 0);
    const overAllocated = Math.max(totalAllocated - totalLandValue, 0);

    return {
      totalPercentage,
      ownerRows,
      totalAllocated,
      unallocated,
      overAllocated,
      remainingPercentage: Math.max(100 - totalPercentage, 0),
      exceeds: totalPercentage > 100.000001 || totalAllocated > totalLandValue + 0.000001,
    };
  }, [owners, totalLandValue, landUnit]);

  const directShare = directLandValue * (directPercentValue / 100);
  const fractionValid = denominatorValue > 0;
  const fractionRatio = fractionValid ? numeratorValue / denominatorValue : 0;
  const fractionShare = fractionLandValue * fractionRatio;
  const convertedSquareFeet = toSquareFeet(converterNumber, convertFrom);
  const convertedValue = fromSquareFeet(convertedSquareFeet, convertTo);

  const hasInvalidInput = [
    totalLand,
    directLand,
    directPercent,
    fractionLand,
    numerator,
    denominator,
    converterValue,
    ...owners.map((owner) => owner.percentage),
  ].some(isInvalidNumber) || (denominator.trim() !== "" && denominatorValue === 0);

  const setOwnerCount = (value: string) => {
    const parsed = Math.max(1, Math.min(12, Math.floor(Number(value) || 1)));
    setOwners((current) => {
      if (parsed <= current.length) return current.slice(0, parsed);
      return [...current, ...Array.from({ length: parsed - current.length }, (_, index) => makeOwner(current.length + index))];
    });
  };

  const updateOwner = (id: string, field: "name" | "percentage", value: string) => {
    setOwners((current) => current.map((owner) => (owner.id === id ? { ...owner, [field]: value } : owner)));
  };

  const addOwner = () => {
    if (owners.length >= 12) {
      toast("You can add up to 12 owners in this worksheet.");
      return;
    }
    setOwners((current) => [...current, makeOwner(current.length)]);
  };

  const removeOwner = (id: string) => {
    if (owners.length === 1) {
      toast("Keep at least one owner in the calculation.");
      return;
    }
    setOwners((current) => current.filter((owner) => owner.id !== id));
  };

  const setQuickFraction = (top: number, bottom: number) => {
    setNumerator(String(top));
    setDenominator(String(bottom));
  };

  const resetAll = () => {
    setTotalLand("");
    setLandUnit("decimal");
    setOwners(defaultOwners);
    setDirectLand("");
    setDirectUnit("decimal");
    setDirectPercent("");
    setFractionLand("");
    setFractionUnit("decimal");
    setNumerator("1");
    setDenominator("2");
    setConverterValue("");
    setConvertFrom("decimal");
    setConvertTo("katha");
    toast("All land calculations have been reset.");
  };

  const copyAllocation = async () => {
    const text = [
      "Jomi Hishab — Land share estimate",
      `Total land: ${formatArea(totalLandValue, landUnit)}`,
      `Allocated: ${formatArea(allocation.totalAllocated, landUnit)} (${formatNumber(allocation.totalPercentage)}%)`,
      `Unallocated: ${formatArea(allocation.unallocated, landUnit)}`,
      ...allocation.ownerRows.map((owner) => `${owner.name || "Owner"}: ${formatNumber(owner.percentage)}% = ${formatArea(owner.amount, landUnit)}`),
      "Estimate only. Check local unit practice and consult the relevant professional for legal or survey use.",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast("Allocation summary copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Could not copy automatically. Please use your browser’s copy command.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f3ec] text-[#27322c]">
      <header className="site-header no-print">
        <div className="page-shell header-inner">
          <a className="brand" href="#share-calculator" aria-label="Jomi Hishab home">
            <img src="/manus-storage/registry-fieldbook-logo_d01a6f82.png" alt="" className="brand-mark" />
            <span>
              <strong>জমি হিসাব</strong>
              <small>BD LAND SHARE CALCULATOR</small>
            </span>
          </a>
          <nav className="header-nav" aria-label="Calculator sections">
            <a href="#share-calculator">Land share</a>
            <a href="#converter">Unit converter</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="intro-section">
          <div className="page-shell intro-grid">
            <div>
              <p className="eyebrow"><span />Bangladesh land calculation</p>
              <h1>Calculate the share<br /><em>before you divide the land.</em></h1>
              <p className="intro-copy">Estimate individual land shares, check remaining allocation, and convert the units people commonly use in Bangladesh—without a login or an external service.</p>
            </div>
            <div className="intro-note">
              <MapPinned size={19} aria-hidden="true" />
              <p><strong>Practical, not official.</strong> Use these figures for mathematical estimation. Land records, surveys, deeds, mutation, and regional unit practice must be checked separately.</p>
            </div>
          </div>
          <div className="fieldbook-divider" aria-hidden="true" />
        </section>

        <div className="page-shell">
          <AdReservation label="Top banner" className="ad-top" />

          <section id="share-calculator" className="share-layout" aria-labelledby="share-title">
            <form className="fieldbook-form" onSubmit={(event) => event.preventDefault()}>
              <div className="section-heading">
                <div>
                  <p className="section-kicker">01 · Total land share</p>
                  <h2 id="share-title">Allocate land by owner</h2>
                </div>
                <Button type="button" variant="ghost" onClick={resetAll} className="reset-button"><RotateCcw size={15} aria-hidden="true" /> Reset all</Button>
              </div>

              {hasInvalidInput && (
                <div className="validation-note" role="status"><AlertTriangle size={16} aria-hidden="true" />Negative or invalid amounts are treated as 0. Use a positive number and a fraction denominator above 0.</div>
              )}

              <div className="input-grid total-land-grid">
                <label className="field-label-wrap" htmlFor="total-land">
                  <span>Total land amount</span>
                  <input id="total-land" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 10" value={totalLand} onChange={(event) => setTotalLand(event.target.value)} aria-invalid={isInvalidNumber(totalLand)} />
                </label>
                <label className="field-label-wrap" htmlFor="total-unit">
                  <span>Unit in use</span>
                  <UnitSelect id="total-unit" value={landUnit} onChange={setLandUnit} />
                </label>
              </div>

              <div className="owner-heading">
                <div>
                  <span className="field-section-title">Owner allocation</span>
                  <small>Add each owner’s percentage. The total should not exceed 100%.</small>
                </div>
                <label className="owner-count" htmlFor="owner-count">Owners
                  <input id="owner-count" type="number" min="1" max="12" value={owners.length} onChange={(event) => setOwnerCount(event.target.value)} />
                </label>
              </div>

              <div className="owner-table" role="table" aria-label="Owner allocation entries">
                <div className="owner-table-head" role="row"><span role="columnheader">Owner</span><span role="columnheader">Share</span><span role="columnheader">Estimated land</span><span aria-hidden="true" /></div>
                {allocation.ownerRows.map((owner, index) => (
                  <div className="owner-row" role="row" key={owner.id}>
                    <label className="owner-name-field" htmlFor={`owner-name-${owner.id}`}>
                      <span className="sr-only">Owner {index + 1} name</span>
                      <input id={`owner-name-${owner.id}`} type="text" value={owner.name} placeholder={`Owner ${index + 1}`} onChange={(event) => updateOwner(owner.id, "name", event.target.value)} />
                    </label>
                    <label className="percent-field" htmlFor={`owner-share-${owner.id}`}>
                      <span className="sr-only">{owner.name || `Owner ${index + 1}`} percentage</span>
                      <input id={`owner-share-${owner.id}`} type="number" min="0" step="any" inputMode="decimal" placeholder="0" value={owner.inputPercentage} onChange={(event) => updateOwner(owner.id, "percentage", event.target.value)} aria-invalid={isInvalidNumber(owner.inputPercentage)} />
                      <b>%</b>
                    </label>
                    <output className="owner-output">{formatArea(owner.amount, landUnit)}</output>
                    <button type="button" className="remove-owner" onClick={() => removeOwner(owner.id)} aria-label={`Remove ${owner.name || `owner ${index + 1}`}`}><Trash2 size={15} aria-hidden="true" /></button>
                  </div>
                ))}
              </div>

              <button type="button" className="add-owner" onClick={addOwner}><Plus size={16} aria-hidden="true" /> Add another owner</button>
            </form>

            <aside className="allocation-statement" aria-live="polite">
              <div className="statement-heading">
                <div>
                  <p className="section-kicker">Live allocation</p>
                  <h2>Share statement</h2>
                </div>
                <Scale size={21} aria-hidden="true" />
              </div>

              <div className={`allocation-primary ${allocation.exceeds ? "over" : ""}`}>
                <span>Total allocated land</span>
                <strong>{formatArea(allocation.totalAllocated, landUnit)}</strong>
                <small>{formatNumber(allocation.totalPercentage)}% of your entered total</small>
              </div>

              <div className={`allocation-bar ${allocation.exceeds ? "over" : ""}`} aria-label={`${formatNumber(allocation.totalPercentage)} percent allocated`}>
                <span style={{ width: `${Math.min(allocation.totalPercentage, 100)}%` }} />
              </div>

              {allocation.exceeds ? (
                <div className="over-warning"><AlertTriangle size={17} aria-hidden="true" /><p><strong>Allocation exceeds the total.</strong> Reduce owner percentages by {formatNumber(allocation.totalPercentage - 100)}% or {formatArea(allocation.overAllocated, landUnit)}.</p></div>
              ) : (
                <div className="remaining-block"><span>Still unallocated</span><strong>{formatArea(allocation.unallocated, landUnit)}</strong><small>{formatNumber(allocation.remainingPercentage)}% remaining</small></div>
              )}

              <div className="statement-facts">
                <div><span>Total entered</span><strong>{formatArea(totalLandValue, landUnit)}</strong></div>
                <div><span>Square feet equivalent</span><strong>{formatNumber(toSquareFeet(totalLandValue, landUnit), 2)} sq ft</strong></div>
              </div>

              <AdReservation label="Calculator-side" className="ad-side" />

              <div className="statement-actions no-print">
                <Button type="button" onClick={copyAllocation} className="action-primary">{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? "Copied" : "Copy share summary"}</Button>
                <Button type="button" variant="outline" onClick={() => window.print()} className="action-secondary"><Printer size={16} aria-hidden="true" /> Print</Button>
              </div>
            </aside>
          </section>

          <AdReservation label="In-content" className="ad-content" />

          <section className="methods-section" aria-labelledby="methods-title">
            <div className="section-heading methods-heading">
              <div><p className="section-kicker">02 · Other ways to estimate</p><h2 id="methods-title">Find one specific share</h2></div>
              <p>Use a percentage when it is written in a record, or enter a fraction such as 3/8 when that is how the share is described.</p>
            </div>

            <div className="method-grid">
              <article className="method-panel" data-note="Field note A · share" aria-labelledby="direct-title">
                <div className="method-title"><span className="method-number">A</span><div><p className="section-kicker">Direct percentage</p><h3 id="direct-title">One owner’s percentage</h3></div></div>
                <div className="input-grid compact-grid">
                  <label className="field-label-wrap" htmlFor="direct-land"><span>Total land</span><input id="direct-land" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="0" value={directLand} onChange={(event) => setDirectLand(event.target.value)} /></label>
                  <label className="field-label-wrap" htmlFor="direct-unit"><span>Unit</span><UnitSelect id="direct-unit" value={directUnit} onChange={setDirectUnit} /></label>
                </div>
                <label className="field-label-wrap percent-wide" htmlFor="direct-percent"><span>Individual ownership percentage</span><div className="percent-input"><input id="direct-percent" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 25" value={directPercent} onChange={(event) => setDirectPercent(event.target.value)} /><b>%</b></div></label>
                <div className="method-result"><span>Individual land share</span><strong>{formatArea(directShare, directUnit)}</strong><small>≈ {formatNumber(fromSquareFeet(toSquareFeet(directShare, directUnit), "decimal"))} decimal · {formatNumber(toSquareFeet(directShare, directUnit), 2)} sq ft</small></div>
              </article>

              <article className="method-panel fraction-panel" data-note="Field note B · fraction" aria-labelledby="fraction-title">
                <div className="method-title"><span className="method-number">B</span><div><p className="section-kicker">Fraction share</p><h3 id="fraction-title">Written as a fraction</h3></div></div>
                <div className="input-grid compact-grid">
                  <label className="field-label-wrap" htmlFor="fraction-land"><span>Total land</span><input id="fraction-land" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="0" value={fractionLand} onChange={(event) => setFractionLand(event.target.value)} /></label>
                  <label className="field-label-wrap" htmlFor="fraction-unit"><span>Unit</span><UnitSelect id="fraction-unit" value={fractionUnit} onChange={setFractionUnit} /></label>
                </div>
                <div className="fraction-entry">
                  <label htmlFor="numerator"><span>Numerator</span><input id="numerator" className="numeric-input" type="number" min="0" step="1" inputMode="numeric" value={numerator} onChange={(event) => setNumerator(event.target.value)} /></label>
                  <span aria-hidden="true">÷</span>
                  <label htmlFor="denominator"><span>Denominator</span><input id="denominator" className="numeric-input" type="number" min="1" step="1" inputMode="numeric" value={denominator} onChange={(event) => setDenominator(event.target.value)} aria-invalid={!fractionValid} /></label>
                </div>
                <div className="quick-fractions no-print" aria-label="Common fractions"><button type="button" onClick={() => setQuickFraction(1, 2)}>1/2</button><button type="button" onClick={() => setQuickFraction(1, 3)}>1/3</button><button type="button" onClick={() => setQuickFraction(1, 4)}>1/4</button><button type="button" onClick={() => setQuickFraction(3, 8)}>3/8</button><button type="button" onClick={() => setQuickFraction(5, 16)}>5/16</button></div>
                <div className="method-result"><span>Land share for {numerator || "0"}/{denominator || "?"}</span><strong>{fractionValid ? formatArea(fractionShare, fractionUnit) : "Enter a valid denominator"}</strong><small>{fractionValid ? `This equals ${formatNumber(fractionRatio * 100)}% of the total land.` : "A denominator cannot be zero."}</small></div>
              </article>
            </div>
          </section>

          <AdReservation label="Mid-page" className="ad-mid" />

          <section id="converter" className="converter-section" data-note="Field note C · unit conversion" aria-labelledby="converter-title">
            <div className="converter-copy"><p className="section-kicker">03 · Land unit converter</p><h2 id="converter-title">Convert familiar Bangladesh land units</h2><p>Choose a unit, enter an amount, and compare it with another common unit. Decimal, শতক, and শতাংশ use the same base area in this calculator.</p><div className="conversion-note"><Ruler size={18} aria-hidden="true" /><span>Working assumptions: 1 decimal / শতক / শতাংশ = 435.6 sq ft; 1 katha = 720 sq ft; 1 bigha = 14,400 sq ft (20 katha). Local practice can differ.</span></div></div>
            <div className="converter-workspace">
              <label className="field-label-wrap" htmlFor="convert-value"><span>Amount to convert</span><input id="convert-value" className="numeric-input" type="number" min="0" step="any" inputMode="decimal" placeholder="e.g. 10" value={converterValue} onChange={(event) => setConverterValue(event.target.value)} /></label>
              <div className="converter-selects"><label className="field-label-wrap" htmlFor="convert-from"><span>From</span><UnitSelect id="convert-from" value={convertFrom} onChange={setConvertFrom} /></label><span className="to-marker" aria-hidden="true">→</span><label className="field-label-wrap" htmlFor="convert-to"><span>To</span><UnitSelect id="convert-to" value={convertTo} onChange={setConvertTo} /></label></div>
              <div className="conversion-result"><span>Converted amount</span><strong>{formatArea(convertedValue, convertTo)}</strong><small>{formatNumber(convertedSquareFeet, 2)} square feet based on the selected working assumptions.</small></div>
            </div>
          </section>

          <section className="reference-section" aria-label="Calculator disclaimer and frequently asked questions">
            <article className="disclaimer-card"><p className="section-kicker">Important</p><h2>This is an estimate, not a land record.</h2><p>জমি হিসাব only performs mathematical calculations from the figures you enter. It is not a legal land record, survey, deed, mutation document, title opinion, or a government authority. For a transaction, inheritance division, boundary matter, or official record, consult the relevant surveyor, lawyer, or authority.</p></article>
            <section className="faq-card" aria-labelledby="faq-title"><p className="section-kicker">FAQ</p><h2 id="faq-title">Land calculation questions</h2><details open><summary>Can I use this for inherited land shares?</summary><p>You can use it to estimate the arithmetic after you know the intended percentage or fraction. It does not determine legal heirs, rights, or a binding partition.</p></details><details><summary>Why does the calculator mention local unit practice?</summary><p>Decimal and square feet are commonly standardised, while katha and bigha can be used differently by locality. Confirm the locally agreed basis before relying on a conversion.</p></details><details><summary>Does this save my land details?</summary><p>No. All calculations run in your browser. There is no account, server-side calculation, or land-information database.</p></details></section>
          </section>

          <AdReservation label="Bottom banner" className="ad-bottom" />
        </div>
      </main>

      <footer className="site-footer no-print"><div className="page-shell footer-inner"><p><strong>জমি হিসাব</strong> · Bangladesh land share calculator and unit converter.</p><p>For estimation only. Verify local practice and official records separately.</p></div></footer>
    </div>
  );
}
