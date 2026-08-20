# Design Direction: Taka Ledger

## Three stylistic approaches

### 1. Taka Ledger
**Very Brief Intro:** A calm, editorial utility inspired by a well-kept Bangladeshi shop ledger. It replaces dashboard noise with a structured work surface that makes the financial result feel dependable.

**Probability:** 0.06

### 2. Bazaar Signboard
**Very Brief Intro:** A confident, vernacular interpretation of local retail signage, using bold type and warm ink colours. It would make calculations feel approachable without turning the interface into decoration.

**Probability:** 0.04

### 3. Field Notebook
**Very Brief Intro:** A tactile worksheet aesthetic that borrows from printed stationery and calculation pads. It presents each input as a deliberate line item, with practical clarity above visual flourish.

**Probability:** 0.08

## Chosen approach: Taka Ledger

### Design Movement
Contemporary **editorial utility design**, informed by Bengali retail ledgers, high-legibility financial statements, and restrained Swiss information hierarchy.

### Core Principles
1. Make the answer visually immediate; supporting numbers must never compete with real profit per order.
2. Treat every cost as a transparent line item, allowing sellers to audit the calculation at a glance.
3. Use generous space, disciplined rules, and tonal grouping rather than card-heavy decoration.
4. Keep the interaction calm and direct: calculations update in place, with no theatrical motion or unnecessary choices.

### Color Philosophy
The palette is built from **warm paper**, **near-black ink**, and a single deep teal borrowed from practical accounting stamps. Warm neutrals make the calculator less clinical; teal denotes values that are actionable or confirmed; muted brick signals a loss without alarming visual noise. The signature colour is **Ledger Teal #0E6655**.

### Layout Paradigm
The page is a vertical **calculation sheet**, not a dashboard: a narrow editorial header flows into a two-column desk layout. On wide screens the input ledger occupies the left spine while a sticky result statement sits on the right; on smaller screens the statement comes directly after the core inputs. Thin separators and grouped sections establish the rhythm.

### Signature Elements
1. A small, squared **taka-stamp** logo and corresponding ledger marker beside important headings.
2. Fine double rules separating calculation groups and report totals.
3. Oversized, tabular profit figures paired with compact Bangla labels for instant scanning.

### Interaction Philosophy
All actions are visible and purposeful. Inputs calculate on every valid change, hover states merely clarify click targets, and feedback appears as compact inline notices or toasts. Copy, print, and reset actions are secondary to the actual calculation.

### Animation
Use only a 150–180ms opacity/colour transition for buttons, form focus rings, and value state changes. A concise fade is allowed for success feedback. There are no scrolling reveals, floating effects, gradients, or decorative movement. Honour `prefers-reduced-motion` by removing transitions.

### Typography System
**Noto Sans Bengali** handles Bangla labels and mixed-language utility copy, while **Manrope** supplies the numerals, English headings, and financial values. Headings are tight and semibold; body text is regular with comfortable line height; key values use tabular numerals and bold weights. No Inter.

### Brand Essence
**A browser-only profit ledger for Bangladeshi Facebook sellers who need a clear, shareable answer before they price a product.**

Personality: **practical, steady, transparent**.

### Brand Voice
Headlines are direct and financially specific; CTAs use plain seller language; microcopy explains an input only when it reduces uncertainty. Avoid hype, generic welcome text, and jargon.

Example lines:

> আপনার আসল লাভ, এক নজরে।

> খরচ বদলালেই হিসাব সঙ্গে সঙ্গে আপডেট হবে।

### Wordmark & Logo
The mark is a squared taka symbol set inside a double-rule ledger stamp, used independently of the “লাভখাতা” wordmark. The wordmark pairs an expressive Bengali title with a compact English descriptor, rather than relying on a default type treatment.

### Signature Brand Color
**Ledger Teal — #0E6655**

## Style Decisions

- Seller-facing labels and result language are **Bangla-led**; compact English is used only where it increases recognition or supports SEO context.
- Advertisement placements are quiet, double-ruled **reserved sponsorship zones**, never dashed generic ad boxes.
- Result surfaces use paper tone, double rules, and statement hierarchy instead of dashboard-card shadows; the profit figure is the decisive visual focal point.
