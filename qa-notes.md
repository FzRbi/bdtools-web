# Pre-delivery visual QA

- Desktop review confirmed the warm-paper, double-rule, Ledger Teal direction and the two-column calculation-sheet hierarchy.
- Mobile review at 390px confirmed that inputs, result statement, actions, calculation table, sponsor zones, and help content stack without horizontal overflow.
- Review refinements adopted: ad zones are quiet ruled sponsorship strips; the result reads as a statement with an enlarged decisive profit line; seller-facing calculation labels are Bangla-led.
- Production validation completed with `pnpm check` and `pnpm build` after the refinements.
- Shareable URL calculation test passed with purchase ৳100, selling ৳200, delivery ৳30, packaging ৳10, ads ৳20, other ৳5, discount ৳10, refund reserve ৳5, and 3 orders: the displayed real profit per order was ৳20, matching the expected calculation.
