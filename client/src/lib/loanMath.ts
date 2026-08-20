export type LoanInputs = {
  loanAmount: number;
  annualInterestRate: number;
  durationMonths: number;
  downPayment: number;
  processingFee: number;
};

export type AmortizationRow = {
  paymentNumber: number;
  openingBalance: number;
  monthlyPayment: number;
  principalPortion: number;
  interestPortion: number;
  remainingBalance: number;
};

export type LoanEstimate = {
  financedAmount: number;
  monthlyRate: number;
  monthlyPayment: number;
  totalPayments: number;
  totalRepayment: number;
  totalInterest: number;
  totalCostWithFee: number;
  schedule: AmortizationRow[];
};

export function isValidLoanInputs(inputs: LoanInputs) {
  return Number.isFinite(inputs.loanAmount) && inputs.loanAmount > 0
    && Number.isFinite(inputs.annualInterestRate) && inputs.annualInterestRate >= 0
    && Number.isFinite(inputs.durationMonths) && Number.isInteger(inputs.durationMonths) && inputs.durationMonths > 0
    && Number.isFinite(inputs.downPayment) && inputs.downPayment >= 0 && inputs.downPayment <= inputs.loanAmount
    && Number.isFinite(inputs.processingFee) && inputs.processingFee >= 0;
}

export function calculateLoanEstimate(inputs: LoanInputs): LoanEstimate | null {
  if (!isValidLoanInputs(inputs)) return null;
  const financedAmount = inputs.loanAmount - inputs.downPayment;
  const monthlyRate = inputs.annualInterestRate / 100 / 12;
  const totalPayments = inputs.durationMonths;
  const monthlyPayment = financedAmount === 0
    ? 0
    : monthlyRate === 0
      ? financedAmount / totalPayments
      : financedAmount * monthlyRate * Math.pow(1 + monthlyRate, totalPayments) / (Math.pow(1 + monthlyRate, totalPayments) - 1);

  const schedule: AmortizationRow[] = [];
  let balance = financedAmount;
  for (let paymentNumber = 1; paymentNumber <= totalPayments; paymentNumber += 1) {
    const openingBalance = balance;
    const interestPortion = monthlyRate === 0 ? 0 : openingBalance * monthlyRate;
    let principalPortion = monthlyRate === 0 ? monthlyPayment : monthlyPayment - interestPortion;
    if (paymentNumber === totalPayments || principalPortion > openingBalance) principalPortion = openingBalance;
    const actualPayment = principalPortion + interestPortion;
    balance = Math.max(0, openingBalance - principalPortion);
    schedule.push({ paymentNumber, openingBalance, monthlyPayment: actualPayment, principalPortion, interestPortion, remainingBalance: balance });
  }
  const totalRepayment = schedule.reduce((sum, row) => sum + row.monthlyPayment, 0);
  const totalInterest = schedule.reduce((sum, row) => sum + row.interestPortion, 0);
  return { financedAmount, monthlyRate, monthlyPayment, totalPayments, totalRepayment, totalInterest, totalCostWithFee: totalRepayment + inputs.processingFee, schedule };
}
