import { ChartOfAccount } from '../types/invoice';

export const chartOfAccounts: ChartOfAccount[] = [
  // Assets
  {
    code: '1000',
    name: 'Business Checking',
    description: 'Primary business checking account',
    category: 'Assets',
    keywords: ['checking', 'bank', 'cash']
  },
  {
    code: '1100',
    name: 'Accounts Receivable',
    description: 'Money owed by customers',
    category: 'Assets',
    keywords: ['receivable', 'owed', 'invoice']
  },
  
  // Expenses
  {
    code: '5010',
    name: 'Office Supplies',
    description: 'Pens, paper, printer cartridges, office equipment',
    category: 'Expenses',
    keywords: ['paper', 'pen', 'stapler', 'printer', 'ink', 'cartridge', 'supplies', 'office', 'stationery', 'amazon', 'staples', 'depot']
  },
  {
    code: '5020',
    name: 'Software Subscriptions',
    description: 'Adobe, Microsoft, Slack, SaaS tools',
    category: 'Expenses',
    keywords: ['adobe', 'microsoft', 'slack', 'zoom', 'software', 'subscription', 'saas', 'app', 'license', 'dropbox', 'google']
  },
  {
    code: '5030',
    name: 'Internet & Phone',
    description: 'Comcast, AT&T, Zoom, communication services',
    category: 'Expenses',
    keywords: ['comcast', 'att', 'verizon', 'internet', 'phone', 'cellular', 'wifi', 'broadband', 'telecom', 'communication']
  },
  {
    code: '5040',
    name: 'Travel & Transportation',
    description: 'Flights, Uber, parking, mileage',
    category: 'Expenses',
    keywords: ['uber', 'lyft', 'taxi', 'flight', 'airline', 'hotel', 'parking', 'gas', 'mileage', 'travel', 'transportation', 'car', 'rental']
  },
  {
    code: '5050',
    name: 'Meals & Entertainment',
    description: 'Client dinners, team lunches, business meals',
    category: 'Expenses',
    keywords: ['restaurant', 'lunch', 'dinner', 'coffee', 'starbucks', 'meal', 'food', 'catering', 'client', 'entertainment', 'bistro', 'cafe']
  },
  {
    code: '5060',
    name: 'Professional Services',
    description: 'Legal, accounting, consulting fees',
    category: 'Expenses',
    keywords: ['lawyer', 'attorney', 'accountant', 'consultant', 'legal', 'professional', 'service', 'advisory', 'consulting']
  },
  {
    code: '5070',
    name: 'Marketing & Advertising',
    description: 'Google Ads, Facebook, print materials',
    category: 'Expenses',
    keywords: ['google', 'facebook', 'advertising', 'marketing', 'ads', 'promotion', 'social', 'media', 'print', 'brochure', 'flyer']
  },
  {
    code: '5080',
    name: 'Utilities',
    description: 'Electricity, water, gas for business premises',
    category: 'Expenses',
    keywords: ['electric', 'electricity', 'water', 'gas', 'utility', 'power', 'energy', 'pge', 'edison']
  },
  {
    code: '5090',
    name: 'Insurance',
    description: 'Business insurance, liability, equipment',
    category: 'Expenses',
    keywords: ['insurance', 'liability', 'coverage', 'premium', 'policy', 'protection']
  }
];