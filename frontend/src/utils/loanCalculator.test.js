import test from "node:test";
import assert from "node:assert/strict";
import { calculateLoan, compareLoanWithScholarship } from "./loanCalculator.js";

test("computes standard EMI and amortization totals", () => {
  const result = calculateLoan({ amount: 100000, annualRate: 12, tenureYears: 1 });
  assert.equal(result.emi, 8884.88);
  assert.equal(result.schedule.length, 12);
  assert.equal(result.totalPaid, 106618.53);
  assert.equal(result.schedule.at(-1).balance, 0);
  assert.ok(result.totalInterest > 0);
});

test("capitalizes moratorium interest before calculating EMI", () => {
  const result = calculateLoan({ amount: 100000, annualRate: 12, tenureYears: 1, moratoriumMonths: 6 });
  assert.equal(result.schedule.length, 18);
  assert.equal(result.schedule[0].phase, "Moratorium");
  assert.equal(result.schedule[0].payment, 0);
  assert.equal(result.schedule[0].balance, 101000);
  assert.ok(result.principalAfterMoratorium > result.originalPrincipal);
  assert.equal(result.schedule.at(-1).balance, 0);
});

test("zero-interest loans split principal evenly", () => {
  const result = calculateLoan({ amount: 12000, annualRate: 0, tenureYears: 1 });
  assert.equal(result.emi, 1000);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPaid, 12000);
});

test("scholarship reduces modeled repayment cost", () => {
  const result = compareLoanWithScholarship({
    amount: 100000,
    scholarshipAmount: 25000,
    annualRate: 12,
    tenureYears: 1
  });
  assert.equal(result.withScholarship.originalPrincipal, 75000);
  assert.ok(result.totalCostSaved > 25000);
  assert.ok(result.withScholarship.totalPaid < result.withoutScholarship.totalPaid);
});

test("rejects invalid calculator input", () => {
  assert.throws(() => calculateLoan({ amount: -1, annualRate: 4, tenureYears: 2 }), RangeError);
  assert.throws(() => calculateLoan({ amount: 1000, annualRate: 4, tenureYears: 2.5 }), RangeError);
});
