# Browser test findings — BDTools

- Root-page navigation, the active Loan EMI card, example loading, copy feedback, zero-interest calculation, duration-unit conversion, and amortization expansion worked in the live browser.
- The zero-interest case of ৳12,000 over 12 monthly payments returned ৳1,000 per month, ৳0 interest, and a final schedule balance of ৳0.
- **Verified defect:** navigating directly to `/loan-emi` rendered the application 404 page instead of the active Loan EMI calculator.
- Planned-tool cards provided clear planned-state feedback rather than pretending to open functional calculators.
- **Repaired and retested:** `/loan-emi` now loads the active calculator at its section and `/tools` now loads the directory at its section; both return the live app rather than a 404 page.
- **Repaired visual-copy inconsistency:** directory labels no longer render duplicated names such as “Age Calculator Calculator.”
