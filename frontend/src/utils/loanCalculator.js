const MONEY_PRECISION = 2;

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 10 ** MONEY_PRECISION) / 10 ** MONEY_PRECISION;
}

function validateInputs({ amount, annualRate, tenureYears, moratoriumMonths = 0 }) {
  if (!Number.isFinite(amount) || amount <= 0) throw new RangeError("Loan amount must be greater than zero.");
  if (!Number.isFinite(annualRate) || annualRate < 0) throw new RangeError("Interest rate cannot be negative.");
  if (!Number.isInteger(tenureYears) || tenureYears < 1 || tenureYears > 40) throw new RangeError("Tenure must be between 1 and 40 whole years.");
  if (!Number.isInteger(moratoriumMonths) || moratoriumMonths < 0 || moratoriumMonths > 120) throw new RangeError("Moratorium must be between 0 and 120 whole months.");
}

export function calculateLoan({ amount, annualRate, tenureYears, moratoriumMonths = 0 }) {
  validateInputs({ amount, annualRate, tenureYears, moratoriumMonths });
  const monthlyRate = annualRate / 1200;
  const tenureMonths = tenureYears * 12;
  let outstanding = roundMoney(amount);
  const schedule = [];

  for (let month = 1; month <= moratoriumMonths; month += 1) {
    const interest = roundMoney(outstanding * monthlyRate);
    outstanding = roundMoney(outstanding + interest);
    schedule.push({
      month,
      phase: "Moratorium",
      payment: 0,
      principal: 0,
      interest,
      balance: outstanding
    });
  }

  const emi = monthlyRate === 0
    ? outstanding / tenureMonths
    : outstanding * monthlyRate * ((1 + monthlyRate) ** tenureMonths) / (((1 + monthlyRate) ** tenureMonths) - 1);
  const roundedEmi = roundMoney(emi);
  let repaymentInterest = 0;
  let repaymentPrincipal = 0;

  for (let month = 1; month <= tenureMonths; month += 1) {
    const interest = roundMoney(outstanding * monthlyRate);
    const principal = month === tenureMonths ? outstanding : Math.min(outstanding, roundMoney(roundedEmi - interest));
    const payment = roundMoney(principal + interest);
    outstanding = roundMoney(Math.max(0, outstanding - principal));
    repaymentInterest = roundMoney(repaymentInterest + interest);
    repaymentPrincipal = roundMoney(repaymentPrincipal + principal);
    schedule.push({
      month: moratoriumMonths + month,
      phase: "Repayment",
      payment,
      principal,
      interest,
      balance: outstanding
    });
  }

  const moratoriumInterest = roundMoney(schedule
    .filter((row) => row.phase === "Moratorium")
    .reduce((sum, row) => sum + row.interest, 0));
  const totalInterest = roundMoney(moratoriumInterest + repaymentInterest);
  const totalPaid = roundMoney(schedule.reduce((sum, row) => sum + row.payment, 0));
  return {
    originalPrincipal: roundMoney(amount),
    principalAfterMoratorium: roundMoney(amount + moratoriumInterest),
    emi: roundedEmi,
    totalInterest,
    totalPaid,
    moratoriumInterest,
    repaymentPrincipal,
    repaymentInterest: roundMoney(repaymentInterest),
    tenureMonths,
    moratoriumMonths,
    schedule
  };
}

export function compareLoanWithScholarship({ amount, scholarshipAmount, annualRate, tenureYears, moratoriumMonths = 0 }) {
  if (!Number.isFinite(scholarshipAmount) || scholarshipAmount < 0) {
    throw new RangeError("Scholarship amount cannot be negative.");
  }
  const withoutScholarship = calculateLoan({ amount, annualRate, tenureYears, moratoriumMonths });
  const reducedAmount = Math.max(0, amount - scholarshipAmount);
  const withScholarship = reducedAmount === 0
    ? {
      originalPrincipal: 0,
      principalAfterMoratorium: 0,
      emi: 0,
      totalInterest: 0,
      totalPaid: 0,
      moratoriumInterest: 0,
      repaymentPrincipal: 0,
      repaymentInterest: 0,
      tenureMonths: tenureYears * 12,
      moratoriumMonths,
      schedule: []
    }
    : calculateLoan({ amount: reducedAmount, annualRate, tenureYears, moratoriumMonths });
  return {
    scholarshipAmount: roundMoney(Math.min(amount, scholarshipAmount)),
    withoutScholarship,
    withScholarship,
    totalCostSaved: roundMoney(withoutScholarship.totalPaid - withScholarship.totalPaid)
  };
}
