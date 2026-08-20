# BDTools browser regression QA

- The root page loaded with the expected directory-first layout. Header anchors, active Loan EMI card scrolling, planned-tool feedback, example loading, zero-interest handling, duration-unit conversion, copy feedback, and amortization expansion all worked in the live browser.
- The 0% regression case of ৳12,000 over 12 months returned a ৳1,000 EMI, ৳0 interest, and a final remaining balance of ৳0.
- Direct `/loan-emi` initially returned a 404 page. The route was added, then retested successfully: it now renders and positions the active calculator. Direct `/tools` was also added and verified to render and position the directory.
- Duplicate directory copy such as “Age Calculator Calculator” was corrected and confirmed in the live browser. No other broken navigation path or calculation inconsistency was observed during this regression pass.
