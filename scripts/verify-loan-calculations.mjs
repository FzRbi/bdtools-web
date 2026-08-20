import { calculateLoanEstimate } from "../client/src/lib/loanMath.ts";

function assert(condition, message) { if (!condition) throw new Error(message); }
function close(actual, expected, tolerance = 0.01) { return Math.abs(actual - expected) <= tolerance; }

const standard = calculateLoanEstimate({ loanAmount: 100000, annualInterestRate: 12, durationMonths: 12, downPayment: 0, processingFee: 0 });
assert(standard && close(standard.monthlyPayment, 8884.8789, 0.01), "Standard EMI formula failed");
assert(standard && close(standard.totalInterest, 6618.55, 0.1), "Standard total interest failed");
assert(standard && close(standard.schedule.at(-1).remainingBalance, 0, 0.0001), "Standard schedule balance failed");

const zeroRate = calculateLoanEstimate({ loanAmount: 10000, annualInterestRate: 0, durationMonths: 12, downPayment: 0, processingFee: 0 });
assert(zeroRate && close(zeroRate.monthlyPayment, 833.3333, 0.01), "Zero-rate EMI failed");
assert(zeroRate && close(zeroRate.totalInterest, 0, 0.0001), "Zero-rate interest failed");

const withDownPayment = calculateLoanEstimate({ loanAmount: 500000, annualInterestRate: 10, durationMonths: 24, downPayment: 100000, processingFee: 2500 });
assert(withDownPayment && close(withDownPayment.financedAmount, 400000), "Down-payment financed amount failed");
assert(calculateLoanEstimate({ loanAmount: 1000, annualInterestRate: 10, durationMonths: 0, downPayment: 0, processingFee: 0 }) === null, "Invalid duration validation failed");
console.log("Loan calculation verification passed.");
