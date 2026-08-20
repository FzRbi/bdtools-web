# Design Direction: Repayment Ledger

## Three stylistic approaches

### 1. Repayment Ledger
**Very Brief Intro:** A practical payment worksheet inspired by loan ledgers, numbered instalment books, and careful account statements. It focuses attention on monthly payment and total cost, without mimicking a bank portal.

**Probability:** 0.08

### 2. Instalment Register
**Very Brief Intro:** A clear repayment calendar arranged as a monthly register, designed to make long schedules less intimidating. It would make payment timing the dominant visual element.

**Probability:** 0.04

### 3. Cost Folio
**Very Brief Intro:** A neutral financial worksheet that emphasises the difference between principal, interest, and fees. It would favour analytic clarity over any relationship to banking brand language.

**Probability:** 0.09

## Chosen approach: Repayment Ledger

### Design Movement
Contemporary **financial worksheet design**, informed by instalment books, payment vouchers, and transparent account statements rather than digital-bank dashboards.

### Core Principles
1. The monthly EMI, total interest, and total repayment must be immediately distinguishable from all other values.
2. Principal, fees, and interest are always shown as separate statement lines so the estimate can be inspected easily.
3. The amortization schedule reads as an orderly ledger table, with the detailed data available but visually subordinate to the repayment summary.
4. Results are explicitly presented as estimates; no visual or verbal cue should imply a bank offer, approval, or official term sheet.

### Color Philosophy
The surface is **ledger ivory**. **Repayment Blue #315E7C** marks money and monthly payment, **Principal Green #47745F** marks the financed amount and balance reduction, and **clay red #AF604B** marks invalid inputs or warning states. Repayment Blue is the signature brand colour.

### Layout Paradigm
The page is a **repayment ledger**: a compact document header flows straight into a loan-entry desk and a payment statement. A white-space advertising break separates the high-level estimate from a expandable detailed amortization ledger, followed by explanatory notes.

### Signature Elements
1. A square **payment-marker** logo built from a simple paper voucher with two horizontal statement lines and a small checked amount box—without text.
2. Navy double rules and monthly tick marks that organise worksheet sections.
3. A three-column monetary statement that consistently separates principal, interest, and total repayment.

### Interaction Philosophy
Inputs update the estimate immediately. A clearly labelled example control can load non-bank-specific sample values. The amortization table expands intentionally and supports printing without making the initial view dense. Input errors tell the user what needs to be corrected.

### Animation
Use short 150ms transitions for focus, button feedback, and schedule expansion only. Never animate money amounts or simulate market activity. Respect reduced-motion preferences.

### Typography System
**Manrope** carries figures, English labels, and headings; **Noto Sans Bengali** supports Taka notation and local terms such as কিস্তি. Monetary values use tabular numerals; small notes use tracked uppercase labels; headings are compact and intentional.

### Brand Essence
**A browser-only repayment worksheet for Bangladeshi users who want to understand the mathematics behind a loan estimate before they compare terms.**

Personality: **transparent, measured, practical**.

### Brand Voice
Copy distinguishes inputs from results, calls every figure an estimate, and explains what lender-specific terms can change. Never speaks as a lender or implies that a user qualifies.

Example lines:

> Estimate the payment before you compare the terms.

> Repayment estimate only—not a bank offer or approval.

### Wordmark & Logo
The payment-marker is a minimal voucher form with two ledger lines and one checked amount square, paired with “কিস্তি হিসাব” and the compact descriptor “BD LOAN EMI CALCULATOR.”

### Signature Brand Color
**Repayment Blue — #315E7C**

## Style Decisions

- Repayment Blue is reserved for monthly payment, interest, total repayment, and financial rules. Principal Green is reserved for financed amount and balance reduction. Clay red is reserved for invalid input and warning states.
- Loan inputs, results, and the schedule are numbered ledger records with double-rule dividers and compact annotations.
- Advertisement reservations are silent ruled white-space zones and never resemble functioning advertisements.
- The document header is compact; loan entry and the live payment statement are the first dominant working experience.
- The recurring repayment statement triad is **principal, interest, total repayment**. Monthly EMI remains the primary result in its own statement position.
- The first major advertising reservation follows the high-level estimate, immediately before the amortization ledger.
