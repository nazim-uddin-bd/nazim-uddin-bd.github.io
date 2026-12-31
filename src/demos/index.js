// Project file name (without .json) and the demo shown on its page.
export const demos = {
  'fixed-asset-management-system': () => import('./FixedAssetDemo.jsx'),
  'loan-management-system': () => import('./LoanDemo.jsx'),
  'bank-statement-download-agent': () => import('./BankDemo.jsx'),
  'sku-costing-software': () => import('./CostingDemo.jsx'),
  'sales-performance-dashboards': () => import('./SalesDemo.jsx'),
  'tax-vat-customs-advisory-agent': () => import('./TaxDemo.jsx'),
};
