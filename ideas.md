# Design Direction: Registry Fieldbook

## Three stylistic approaches

### 1. Registry Fieldbook
**Very Brief Intro:** A dependable property-calculation workspace inspired by cadastral maps, land registry forms, and survey notebooks. It makes shares and conversions feel precise without adopting a heavy government-portal aesthetic.

**Probability:** 0.05

### 2. Courtyard Ledger
**Very Brief Intro:** A warmer, domestic document style influenced by family land records and handwritten partitions. It would feel calm and personal while remaining practical for inherited property discussions.

**Probability:** 0.08

### 3. Topographic Index
**Very Brief Intro:** A clean cartographic interface with measured lines, annotation bands, and quiet contour motifs. It would foreground unit conversion and spatial reasoning using a modern editorial system.

**Probability:** 0.03

## Chosen approach: Registry Fieldbook

### Design Movement
Contemporary **cartographic editorial design**, combining the clarity of survey sheets, cadastral maps, and disciplined public-record forms.

### Core Principles
1. Make calculation states visible as a transparent record: total land, allocation, remainder, and converted values are easy to trace.
2. Use spatial organisation, measurement rules, and field annotations instead of dashboard cards and decorative widgets.
3. Keep the user in control with obvious units, concise assumptions, and warnings that identify over-allocation calmly.
4. Support family and individual use through plain language, generous spacing, and mobile-first progressive disclosure.

### Color Philosophy
The palette uses **parchment white** for readability, **survey green** for confirmed values, **plot blue** for unit conversion, and **earth-clay** only for warnings. The signature colour is **Survey Green #245B45**, evoking an official survey stamp without claiming governmental authority.

### Layout Paradigm
The page behaves like a **fieldbook**: an introductory title strip leads into a primary allocation worksheet with a live statement attached to its edge. Secondary methods—direct percentage, fraction, and unit conversion—are organised as linked field notes below, so one mental model progresses through the page rather than resembling a dashboard.

### Signature Elements
1. A simplified **plot-marker** logo: a square land parcel with one measured diagonal and no text.
2. Fine coordinate rules and numbered survey markers framing calculation sections.
3. A compact allocation bar that visualises allocated versus unallocated land without becoming a chart.

### Interaction Philosophy
Input changes update their associated statement immediately. Add/remove owner controls remain explicit, warnings explain exactly what exceeds the total, and reset/copy/print are secondary record actions. There is no animation that could imply legal validation.

### Animation
Use only brief 150ms colour and opacity transitions for focus states, status changes, and buttons. Allocation bars may update without motion when reduced motion is preferred. Avoid decorative movement, glow, and scrolling effects.

### Typography System
**Noto Sans Bengali** is used for Bangla terminology, while **Manrope** is used for measurements, numeric values, and English explanatory copy. Section numerals use tabular figures; headings are compact and semibold; calculation values are bold and aligned.

### Brand Essence
**A simple, browser-only fieldbook for people in Bangladesh to estimate land shares and convert familiar land units with clarity.**

Personality: **measured, clear, dependable**.

### Brand Voice
Write as a practical guide, not a legal authority. Headings name the task plainly and microcopy makes the assumption visible. Avoid state-like claims, legal jargon, or reassurance that implies an official record.

Example lines:

> Calculate the share before you divide the land.

> Use this as a mathematical estimate—not as a survey or deed.

### Wordmark & Logo
The plot-marker is a measured square parcel with a diagonal survey line and a small corner reference point, paired with the Bangla wordmark “জমি হিসাব” and a restrained English descriptor.

### Signature Brand Color
**Survey Green — #245B45**

## Style Decisions

- Primary labels use plain English with Bangladesh-specific unit names; Bangla terminology appears alongside units where it improves familiarity.
- All calculation surfaces use paper tone, coordinate rules, and statement hierarchy rather than lifted cards or dashboard panels.
- Advertisement placements are quiet ruled reservation zones that never imitate actual ads or interrupt a calculation.
- Headlines remain inside the Manrope and Noto Sans Bengali system; emphasis is through scale, alignment, and Survey Green rather than decorative serif italics.
- Plot Blue #346B8E is reserved for conversion and spatial-comparison work, while Survey Green stays reserved for confirmed allocation values and key actions.
- Each primary calculation surface uses a field-note annotation and a ruled header, so the page reads as one connected registry document.
