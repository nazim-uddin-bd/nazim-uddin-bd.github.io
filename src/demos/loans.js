import { number } from './number.js';

export const currencies = ['BDT', 'USD', 'EUR'];
// Bank, financial year (July 2025 to June 2026), then a running number.
export const loanNumber = (id) => `BANK-2526-${String(id).padStart(5, '0')}`;
export const inBdt = (loan) => Math.round(loan.amount * loan.rate);

// Simple interest for June 2026: 30 days of a 365-day year.
export const MONTH = 'June 2026';
export const DAYS = 30;
export const interest = (loan) => Math.round((inBdt(loan) * loan.percent * DAYS) / 36500);

// The rules for approving a loan's interest journal. A loan is returned unchanged when a step is not allowed.
export function act(loan, person, step) {
  const own = loan.preparedBy === person;
  if (step === 'approve' && loan.status === 'waiting' && !own) return { ...loan, status: 'approved', checkedBy: person };
  if (step === 'return' && loan.status === 'waiting' && !own) return { ...loan, status: 'returned', checkedBy: person };
  if (step === 'resubmit' && loan.status === 'returned' && own) return { ...loan, status: 'waiting', checkedBy: null };
  return loan;
}

// Every loan is outstanding. Interest counts only after its journal is approved.
export function dashboard(loans) {
  const sum = (list, value) => list.reduce((total, l) => total + value(l), 0);
  return {
    rows: currencies.map((currency) => {
      const same = loans.filter((l) => l.currency === currency);
      return { currency, amount: sum(same, (l) => l.amount), bdt: sum(same, inBdt) };
    }),
    total: sum(loans, inBdt),
    interest: sum(loans.filter((l) => l.status === 'approved'), interest),
    waiting: loans.filter((l) => l.status === 'waiting').length,
  };
}

export function readLoan(form) {
  const errors = {};
  const name = form.name.trim();
  const amount = number(form.amount);
  const rate = form.currency === 'BDT' ? 1 : number(form.rate);
  const percent = number(form.percent);
  if (!name) errors.name = 'Enter a name for the loan.';
  if (!Number.isInteger(amount) || amount < 1 || amount > 1e8) errors.amount = 'Enter a whole number from 1 to 100,000,000.';
  if (!(rate > 0 && rate <= 500)) errors.rate = 'Enter a rate above 0, up to 500.';
  if (!(percent > 0 && percent <= 50)) errors.percent = 'Enter a rate above 0, up to 50.';
  return { errors, loan: { name, currency: form.currency, amount, rate, percent } };
}
