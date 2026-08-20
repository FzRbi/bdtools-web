/**
 * DATE REGISTER — Bangladesh age calculator.
 * Keep the interface as a reliable local-date record: Chronicle Blue for age, Milestone Green for birthdays.
 */
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CalendarCheck2,
  CalendarClock,
  Check,
  Copy,
  FileText,
  GitCompareArrows,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  addYearsClamped,
  ageBetween,
  birthdayInYear,
  compareDates,
  dayDifference,
  formatDate,
  localTodayISO,
  parseISODate,
  weekdayName,
} from "@/lib/dateMath";

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(Math.max(0, value));
}

function isValidAgeNumber(value: string) {
  if (value.trim() === "") return false;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 && Number.isInteger(parsed);
}

function currentAgeTitle(age: { years: number; months: number; days: number } | null) {
  return age ? `${age.years} years, ${age.months} months, ${age.days} days` : "—";
}

function AdReservation({ label, className = "" }: { label: string; className?: string }) {
  return <aside className={`ad-reservation no-print ${className}`} aria-label={`${label} advertisement reservation`}><span>Reserved placement</span><small>{label} sponsorship zone</small></aside>;
}

function DateInput({ id, label, value, onChange, helper }: { id: string; label: string; value: string; onChange: (value: string) => void; helper?: string }) {
  return <label className="field-label-wrap" htmlFor={id}><span>{label}</span><input id={id} type="date" value={value} onChange={(event) => onChange(event.target.value)} />{helper && <small>{helper}</small>}</label>;
}

export default function Home() {
  const today = useMemo<string>(() => localTodayISO(), []);
  const [birthDate, setBirthDate] = useState("");
  const [referenceDate, setReferenceDate] = useState(today);
  const [specificDate, setSpecificDate] = useState(today);
  const [differenceFirst, setDifferenceFirst] = useState("");
  const [differenceSecond, setDifferenceSecond] = useState("");
  const [eligibilityBirth, setEligibilityBirth] = useState("");
  const [minimumAge, setMinimumAge] = useState("18");
  const [applicationDate, setApplicationDate] = useState(today);
  const [copied, setCopied] = useState(false);

  const birth = parseISODate(birthDate);
  const reference = parseISODate(referenceDate);
  const specific = parseISODate(specificDate);
  const primaryAge = birth && reference ? ageBetween(birth, reference) : null;
  const primaryDays = birth && reference && primaryAge ? dayDifference(birth, reference) : 0;
  const primaryMonths = primaryAge ? primaryAge.years * 12 + primaryAge.months : 0;
  const primaryWeeks = Math.floor(primaryDays / 7);
  const primaryHours = primaryDays * 24;
  const primaryDateError = birth && reference && compareDates(reference, birth) < 0;

  const specificAge = birth && specific ? ageBetween(birth, specific) : null;
  const specificError = birth && specific && compareDates(specific, birth) < 0;

  const birthday = birth && reference && primaryAge ? (() => {
    const thisYear = birthdayInYear(birth, reference.year);
    const next = compareDates(thisYear, reference) >= 0 ? thisYear : birthdayInYear(birth, reference.year + 1);
    return { next, remaining: dayDifference(reference, next), ageTurning: next.year - birth.year };
  })() : null;

  const differenceA = parseISODate(differenceFirst);
  const differenceB = parseISODate(differenceSecond);
  const difference = differenceA && differenceB ? (() => {
    const older = compareDates(differenceA, differenceB) <= 0 ? differenceA : differenceB;
    const newer = older === differenceA ? differenceB : differenceA;
    return ageBetween(older, newer);
  })() : null;

  const eligibilityDOB = parseISODate(eligibilityBirth);
  const eligibilityReference = parseISODate(applicationDate);
  const parsedMinimumAge = Number(minimumAge);
  const validMinimumAge = Number.isFinite(parsedMinimumAge) && parsedMinimumAge >= 0 && Number.isInteger(parsedMinimumAge);
  const eligibilityDate = eligibilityDOB && validMinimumAge ? addYearsClamped(eligibilityDOB, parsedMinimumAge) : null;
  const eligible = eligibilityDate && eligibilityReference ? compareDates(eligibilityReference, eligibilityDate) >= 0 : null;

  const resetAll = () => {
    setBirthDate(""); setReferenceDate(today); setSpecificDate(today); setDifferenceFirst(""); setDifferenceSecond(""); setEligibilityBirth(""); setMinimumAge("18"); setApplicationDate(today); toast("All date entries have been reset.");
  };
  const useToday = (setter: (value: string) => void) => setter(today);
  const copySummary = async () => {
    const lines = [
      "Boyosh Hisab — Bangladesh Age Calculator",
      `Date of birth: ${birth ? formatDate(birth) : "Not entered"}`,
      `Calculation date: ${reference ? formatDate(reference) : "Not entered"}`,
      `Exact age: ${currentAgeTitle(primaryAge)}`,
      `Next birthday: ${birthday ? formatDate(birthday.next, true) : "Not available"}`,
      "Mathematical date calculation only. Not a legal, institutional, government, exam, visa, or job eligibility decision.",
    ].join("\n");
    try { await navigator.clipboard.writeText(lines); setCopied(true); toast("Age summary copied."); window.setTimeout(() => setCopied(false), 1800); }
    catch { toast("Could not copy automatically. Please use your browser’s copy command."); }
  };

  return <div className="min-h-screen bg-[#f7f7f3] text-[#2a353e]">
    <header className="site-header no-print"><div className="page-shell header-inner"><a className="brand" href="#age-record" aria-label="Boyosh Hisab home"><img src="/manus-storage/date-register-logo_ff678a48.png" alt="" className="brand-mark" /><span><strong>বয়স হিসাব</strong><small>BD AGE CALCULATOR</small></span></a><nav className="header-nav" aria-label="Calculator sections"><a href="#age-record">Age record</a><a href="#date-tools">Date tools</a></nav></div></header>
    <main>
      <section className="intro-section"><div className="page-shell intro-grid"><div><p className="eyebrow"><span />Bangladesh date calculation</p><h1>See the time between<br /><em>the dates that matter.</em></h1><p className="intro-copy">Calculate an exact age, check a birthday milestone, compare two dates of birth, or test a generic minimum-age rule with clear local browser date handling.</p></div><div className="intro-note"><CalendarCheck2 size={19} aria-hidden="true" /><p><strong>Date calculation only.</strong> This page performs calendar arithmetic from the dates you enter. It does not determine official, legal, government, exam, visa, job, or institutional eligibility.</p></div></div><div className="calendar-divider" aria-hidden="true" /></section>
      <div className="page-shell">
        <AdReservation label="Top banner" className="ad-top" />
        <section id="age-record" className="age-layout" aria-labelledby="age-title">
          <div className="age-desk"><div className="section-heading"><div><p className="section-kicker">01 · Primary age record</p><h2 id="age-title">Calculate current or exact age</h2></div><Button type="button" variant="ghost" onClick={resetAll} className="reset-button"><RotateCcw size={15} aria-hidden="true" /> Reset all</Button></div>
            <article className="date-note" data-register="Register A · dates in use"><div className="note-heading"><span className="note-index">A</span><div><h3>Date of birth and calculation date</h3><p>Use today by default, or select a past or future date to calculate the age on that day.</p></div></div><div className="input-grid date-grid"><DateInput id="birth-date" label="Date of birth · জন্ম তারিখ" value={birthDate} onChange={setBirthDate} /><div className="reference-field"><DateInput id="reference-date" label="Calculate age as of" value={referenceDate} onChange={setReferenceDate} /><button type="button" className="today-button no-print" onClick={() => useToday(setReferenceDate)}>Use today</button></div></div>{primaryDateError && <div className="validation-note" role="status"><AlertTriangle size={16} aria-hidden="true" />The calculation date must be on or after the date of birth.</div>}</article>
            <div className="age-columns" aria-live="polite"><div><span>Years</span><strong>{primaryAge ? formatNumber(primaryAge.years) : "—"}</strong></div><div><span>Months</span><strong>{primaryAge ? formatNumber(primaryAge.months) : "—"}</strong></div><div><span>Days</span><strong>{primaryAge ? formatNumber(primaryAge.days) : "—"}</strong></div></div>
            <div className="exact-grid"><article className="exact-note"><p className="section-kicker">Exact age</p><h3>{currentAgeTitle(primaryAge)}</h3><p>{primaryAge ? `From ${formatDate(birth!)} to ${formatDate(reference!)}.` : "Enter a date of birth to create an exact age record."}</p></article><article className="totals-note"><p className="section-kicker">Elapsed calendar totals</p><div className="total-list"><span><b>{primaryAge ? formatNumber(primaryMonths) : "—"}</b> total months</span><span><b>{primaryAge ? formatNumber(primaryWeeks) : "—"}</b> full weeks</span><span><b>{primaryAge ? formatNumber(primaryDays) : "—"}</b> total days</span><span><b>{primaryAge ? formatNumber(primaryHours) : "—"}</b> calendar hours</span></div><small>Calendar hours use 24 hours for each complete calendar day.</small></article></div>
          </div>
          <aside className="age-statement" aria-live="polite"><div className="statement-heading"><div><p className="section-kicker">Live age statement</p><h2>Age record</h2></div><FileText size={21} aria-hidden="true" /></div><div className="statement-primary"><span>Exact current age</span><strong>{currentAgeTitle(primaryAge)}</strong><small>{primaryAge ? "Based on the date of birth and reference date in Register A." : "Add a date of birth to calculate a precise age."}</small></div><div className="statement-facts"><div><span>Born on</span><strong>{birth ? weekdayName(birth) : "—"}</strong></div><div><span>Reference date</span><strong>{reference ? formatDate(reference) : "—"}</strong></div></div><div className="birthday-block"><span>Next birthday</span><strong>{birthday ? formatDate(birthday.next, true) : "—"}</strong><p>{birthday ? `${birthday.remaining === 0 ? "Today" : `${formatNumber(birthday.remaining)} days remaining`} · turns ${formatNumber(birthday.ageTurning)}` : "Available after a valid date of birth."}</p>{birth?.month === 2 && birth.day === 29 && <small>For this calendar calculation, a 29 February birthday falls on 28 February in a non-leap year.</small>}</div><AdReservation label="Calculator-side" className="ad-side" /><div className="statement-actions no-print"><Button type="button" onClick={copySummary} className="action-primary">{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? "Copied" : "Copy age summary"}</Button><Button type="button" variant="outline" onClick={() => window.print()} className="action-secondary"><Printer size={16} aria-hidden="true" /> Print</Button></div></aside>
        </section>
        <AdReservation label="In-content" className="ad-content" />
        <section id="date-tools" className="tools-section" aria-labelledby="tools-title"><div className="section-heading"><div><p className="section-kicker">02 · Related date records</p><h2 id="tools-title">Check dates in other ways</h2></div><p className="section-intro">Each calculation is independent. It uses only dates entered in that section and reports calendar arithmetic without connecting to an outside rule or institution.</p></div><div className="tool-grid">
          <article className="tool-panel" data-register="Register B · selected date"><div className="tool-heading"><span className="note-index">B</span><div><h3>Age on a specific date</h3><p>Choose a date in the past or future.</p></div></div><div className="reference-field"><DateInput id="specific-date" label="Selected calculation date" value={specificDate} onChange={setSpecificDate} /><button type="button" className="today-button no-print" onClick={() => useToday(setSpecificDate)}>Use today</button></div><div className="tool-result"><span>Age on selected date</span><strong>{currentAgeTitle(specificAge)}</strong><small>{specificError ? "The selected date is before the date of birth." : specificAge && specific ? `As of ${formatDate(specific)}.` : "Enter a primary date of birth above, then select a date."}</small></div></article>
          <article className="tool-panel difference-panel" data-register="Register C · date difference"><div className="tool-heading"><span className="note-index">C</span><div><h3>Difference between two dates of birth</h3><p>The calculation always compares the older date with the newer date.</p></div></div><div className="input-grid date-grid"><DateInput id="difference-first" label="First date of birth" value={differenceFirst} onChange={setDifferenceFirst} /><DateInput id="difference-second" label="Second date of birth" value={differenceSecond} onChange={setDifferenceSecond} /></div><div className="tool-result"><span>Exact date difference</span><strong>{currentAgeTitle(difference)}</strong><small>{differenceA && differenceB ? "The difference is expressed as completed years, months, and days." : "Enter two dates of birth to compare them."}</small></div></article>
          <article className="tool-panel eligibility-panel" data-register="Register D · minimum age"><div className="tool-heading"><span className="note-index">D</span><div><h3>Generic minimum-age check</h3><p>Use the actual age rule supplied by the relevant form or institution.</p></div></div><div className="input-grid eligibility-grid"><DateInput id="eligibility-birth" label="Date of birth" value={eligibilityBirth} onChange={setEligibilityBirth} /><label className="field-label-wrap" htmlFor="minimum-age"><span>Required minimum age</span><input id="minimum-age" type="number" min="0" step="1" inputMode="numeric" value={minimumAge} onChange={(event) => setMinimumAge(event.target.value)} aria-invalid={minimumAge !== "" && !isValidAgeNumber(minimumAge)} /></label><div className="reference-field"><DateInput id="application-date" label="Reference / application date" value={applicationDate} onChange={setApplicationDate} /><button type="button" className="today-button no-print" onClick={() => useToday(setApplicationDate)}>Use today</button></div></div><div className={`tool-result eligibility-result ${eligible === false ? "not-met" : ""}`}><span>Minimum-age result</span><strong>{eligible === null ? "—" : eligible ? "Minimum age met" : "Minimum age not met"}</strong><small>{eligibilityDate && eligibilityReference ? `${eligible ? "The minimum-age date was" : "The minimum-age date will be"} ${formatDate(eligibilityDate)}. This is a date calculation only, not an institutional eligibility decision.` : "Enter a date of birth, a whole-number minimum age, and a reference date."}</small></div></article>
        </div></section>
        <AdReservation label="Mid-page" className="ad-mid" />
        <section className="reference-section" data-register="Register E · notes" aria-label="Age calculator limitations and frequently asked questions"><article className="disclaimer-card"><p className="section-kicker">Important limitation</p><h2>Age arithmetic is not an official eligibility decision.</h2><p>বয়স হিসাব calculates elapsed calendar time from the dates you enter. It does not verify identity documents, determine a government or institutional rule, provide legal advice, or confirm eligibility for a job, exam, visa, benefit, school, or other application. Always check the exact rule and official authority that applies to your case.</p></article><section className="faq-card" aria-labelledby="faq-title"><p className="section-kicker">FAQ</p><h2 id="faq-title">Date calculation notes</h2><details open><summary>Why are dates handled without time of day?</summary><p>This calculator uses date-only entries and UTC-backed calendar math, which avoids the one-day shifts that can occur when a browser timezone changes a date-time value.</p></details><details><summary>How are leap years and February 29 birthdays handled?</summary><p>Month lengths and leap years are calculated from the calendar. For the next birthday, a February 29 birth date falls on February 28 in a non-leap year.</p></details><details><summary>Can I use a future calculation date?</summary><p>Yes. A future reference date can show the mathematically calculated age on that day, provided it is not earlier than the date of birth.</p></details></section></section>
        <AdReservation label="Bottom banner" className="ad-bottom" />
      </div>
    </main>
    <footer className="site-footer no-print"><div className="page-shell footer-inner"><p><strong>বয়স হিসাব</strong> · Bangladesh age and birthday date calculator.</p><p>Mathematical date calculation only. Not an official eligibility decision.</p></div></footer>
  </div>;
}
