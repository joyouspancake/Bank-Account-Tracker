/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { StatementSample, Transaction } from '../types';

export const STATEMENT_SAMPLES: StatementSample[] = [
  {
    id: 'chase-checking',
    name: 'Chase Total Checking January',
    bankName: 'Chase Bank',
    rawText: `CHASE ALLIANCE CHECKING STATEMENT
For Period: 01/01/2026 to 01/31/2026
Account Number: *********-4890

TRANSACTION HISTORY:
Date      Description                   Amount
01/02     DIRECT DEP PAYROLL / TECHCORP  +$4,250.00
01/03     SAFEWAY STORE #4102 SEATTLE   -$184.20
01/05     STARBUCKS COFFEE CONC 0928   -$14.50
01/08     COMCAST CABLE BILL ONLINE     -$89.99
01/10     SHELL OIL CO 928394 AUTO      -$45.00
01/12     MCDONALD'S Q92 RESTAURANT     -$18.75
01/14     TRANSFER TO UTILITY - METROGA  -$145.20
01/15     VENMO CASH-OUT                +$250.00
01/18     WHOLE FOODS SEATTLE WA        -$112.45
01/20     STATE FARM MUTUAL AUTO INS    -$120.00
01/22     AMAZON.COM SERVICE AMZN       -$64.20
01/25     TRADER JOE'S #501 GROCERY     -$98.30
01/28     UBER* TRIP RIDE SHARE HELP    -$24.50
01/29     STEAM GAMES DIGITAL PLAY      -$59.99
01/30     CHRONIC COFFEE NEW YORK NY    -$9.80`
  },
  {
    id: 'amex-gold',
    name: 'AMEX Gold Card Activity',
    bankName: 'American Express',
    rawText: `AMERICAN EXPRESS GOLD CARD
Statement End Date: 02/15/2026
Prepared for: J. Doe

New Activity Details:
02/01   NETFLIX STREAMING SERVICES     $15.49   (Expense)
02/03   SWEETGREEN SALAD NEW YORK      $19.50   (Expense)
02/04   COSTCO WHSE #248 MEMBRSH       $240.20  (Expense)
02/06   EXXONMOBIL GAS STATION CO      $55.00   (Expense)
02/07   AIRBNB HOLIDAY BOOKINGS RES    $420.00  (Expense)
02/09   CHIPOTLE ONLINE APP GRUB       $22.80   (Expense)
02/11   DELTA AIRLINES MOBILE FLT      $275.00  (Expense)
02/12   REVOLUT CASH TOP-UP            $100.00  (Expense)
02/14   OLIVE GARDEN ITALIAN FOOD      $124.30  (Expense)
02/15   SUBWAY RIDE NYC TRANSIT        $5.80    (Expense)`
  },
  {
    id: 'wells-fargo',
    name: 'Wells Fargo Checking & Bills',
    bankName: 'Wells Fargo LLC',
    rawText: `WELLS FARGO CONSUMER SINK-FUND ACCT
Report Period: 03/01/2026 - 03/30/2026

POSTED TRANSACTIONS:
Mar 01, 2026  STREAK APARTMENT RENTAL RNT   -$1,800.00
Mar 03, 2026  EMPLOYER DEPOSIT - SALARY     +$3,800.00
Mar 06, 2026  CONEDISON POWER HEAT ENERGY   -$168.10
Mar 08, 2026  SPECTRUM ISP BROADBAND COMM   -$79.99
Mar 12, 2026  CVS RETAIL MEDICAL STORE      -$34.50
Mar 15, 2026  UBER* EATS MEAL DELIVERY      -$46.80
Mar 18, 2026  CHEVRON STATION AUTO FUEL     -$48.00
Mar 20, 2026  TARGET STORES SUPERCENTER     -$134.50
Mar 24, 2026  APPLE SERVICES BILL MON       -$9.99
Mar 28, 2026  NINTENDO ONLINE DIGITAL SHOP  -$19.50`
  }
];

export const MOCK_TRANSACTIONS: Record<string, Transaction[]> = {
  'chase-checking': [
    {
      id: 'cc-1',
      date: '2026-01-02',
      description: 'DIRECT DEP PAYROLL / TECHCORP',
      merchant: 'TechCorp Payroll',
      amount: 4250.00,
      type: 'income',
      category: 'Income & Salary',
      confidence: 1.0,
      explanation: 'Identified payroll direct deposit from software tech company.'
    },
    {
      id: 'cc-2',
      date: '2026-01-03',
      description: 'SAFEWAY STORE #4102 SEATTLE',
      merchant: 'Safeway',
      amount: 184.20,
      type: 'expense',
      category: 'Groceries',
      confidence: 0.98,
      explanation: 'Safeway is a well-known grocery supermarket chain.'
    },
    {
      id: 'cc-3',
      date: '2026-01-05',
      description: 'STARBUCKS COFFEE CONC 0928',
      merchant: 'Starbucks',
      amount: 14.50,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 1.0,
      explanation: 'Standard coffeeshop chain classification.'
    },
    {
      id: 'cc-4',
      date: '2026-01-08',
      description: 'COMCAST CABLE BILL ONLINE',
      merchant: 'Comcast / Xfinity',
      amount: 89.99,
      type: 'expense',
      category: 'Utilities & Bills',
      confidence: 0.95,
      explanation: 'Comcast provides internet and cable bill utility.'
    },
    {
      id: 'cc-5',
      date: '2026-01-10',
      description: 'SHELL OIL CO 928394 AUTO',
      merchant: 'Shell Station',
      amount: 45.00,
      type: 'expense',
      category: 'Auto & Transport',
      confidence: 0.97,
      explanation: 'Gasoline and service station expense.'
    },
    {
      id: 'cc-6',
      date: '2026-01-12',
      description: "MCDONALD'S Q92 RESTAURANT",
      merchant: "McDonald's",
      amount: 18.75,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 1.0,
      explanation: 'Fast food burger restaurant franchise.'
    },
    {
      id: 'cc-7',
      date: '2026-01-14',
      description: 'TRANSFER TO UTILITY - METROGA',
      merchant: 'MetroGas Power',
      amount: 145.20,
      type: 'expense',
      category: 'Utilities & Bills',
      confidence: 0.94,
      explanation: 'Gas grid provider utility payment.'
    },
    {
      id: 'cc-8',
      date: '2026-01-15',
      description: 'VENMO CASH-OUT',
      merchant: 'Venmo Transfer',
      amount: 250.00,
      type: 'income',
      category: 'Income & Salary',
      confidence: 0.85,
      explanation: 'Inbound credit from mobile Venmo cash-out.'
    },
    {
      id: 'cc-9',
      date: '2026-01-18',
      description: 'WHOLE FOODS SEATTLE WA',
      merchant: 'Whole Foods Market',
      amount: 112.45,
      type: 'expense',
      category: 'Groceries',
      confidence: 0.99,
      explanation: 'Gourmet health and organic grocery provider.'
    },
    {
      id: 'cc-10',
      date: '2026-01-20',
      description: 'STATE FARM MUTUAL AUTO INS',
      merchant: 'State Farm Insurance',
      amount: 120.00,
      type: 'expense',
      category: 'Utilities & Bills',
      confidence: 0.90,
      explanation: 'Automobile insurance utility payment.'
    },
    {
      id: 'cc-11',
      date: '2026-01-22',
      description: 'AMAZON.COM SERVICE AMZN',
      merchant: 'Amazon',
      amount: 64.20,
      type: 'expense',
      category: 'Shopping & Retail',
      confidence: 0.95,
      explanation: 'E-commerce goods purchase.'
    },
    {
      id: 'cc-12',
      date: '2026-01-25',
      description: "TRADER JOE'S #501 GROCERY",
      merchant: "Trader Joe's",
      amount: 98.30,
      type: 'expense',
      category: 'Groceries',
      confidence: 0.99,
      explanation: 'Grocery store supermarket sweep.'
    },
    {
      id: 'cc-13',
      date: '2026-01-28',
      description: 'UBER* TRIP RIDE SHARE HELP',
      merchant: 'Uber Rides',
      amount: 24.50,
      type: 'expense',
      category: 'Auto & Transport',
      confidence: 0.98,
      explanation: 'Ride-hailing transport service transaction.'
    },
    {
      id: 'cc-14',
      date: '2026-01-29',
      description: 'STEAM GAMES DIGITAL PLAY',
      merchant: 'Steam Desktop Client',
      amount: 59.99,
      type: 'expense',
      category: 'Entertainment & Leisure',
      confidence: 0.95,
      explanation: 'Computer game digital download distributor.'
    },
    {
      id: 'cc-15',
      date: '2026-01-30',
      description: 'CHRONIC COFFEE NEW YORK NY',
      merchant: 'Chronic Coffee Roasters',
      amount: 9.80,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 0.91,
      explanation: 'New York independent artisanal coffee shop.'
    }
  ],
  'amex-gold': [
    {
      id: 'ag-1',
      date: '2026-02-01',
      description: 'NETFLIX STREAMING SERVICES',
      merchant: 'Netflix Inc',
      amount: 15.49,
      type: 'expense',
      category: 'Entertainment & Leisure',
      confidence: 0.98,
      explanation: 'Subscription entertainment and film platform.'
    },
    {
      id: 'ag-2',
      date: '2026-02-03',
      description: 'SWEETGREEN SALAD NEW YORK',
      merchant: 'Sweetgreen',
      amount: 19.50,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 0.99,
      explanation: 'Bespoke healthy salad chains in Manhattan.'
    },
    {
      id: 'ag-3',
      date: '2026-02-04',
      description: 'COSTCO WHSE #248 MEMBRSH',
      merchant: 'Costco Wholesale',
      amount: 240.20,
      type: 'expense',
      category: 'Groceries',
      confidence: 0.95,
      explanation: 'Bulk retail discount marketplace supplies.'
    },
    {
      id: 'ag-4',
      date: '2026-02-06',
      description: 'EXXONMOBIL GAS STATION CO',
      merchant: 'ExxonMobil',
      amount: 55.00,
      type: 'expense',
      category: 'Auto & Transport',
      confidence: 0.99,
      explanation: 'Refueling gasoline vehicle station.'
    },
    {
      id: 'ag-5',
      date: '2026-02-07',
      description: 'AIRBNB HOLIDAY BOOKINGS RES',
      merchant: 'Airbnb Travel',
      amount: 420.00,
      type: 'expense',
      category: 'Travel & Hospitality',
      confidence: 0.98,
      explanation: 'Vacation property lease and booking fees.'
    },
    {
      id: 'ag-6',
      date: '2026-02-09',
      description: 'CHIPOTLE ONLINE APP GRUB',
      merchant: 'Chipotle Mexican Grill',
      amount: 22.80,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 0.98,
      explanation: 'Fast-casual Mexican burrito chains.'
    },
    {
      id: 'ag-7',
      date: '2026-02-11',
      description: 'DELTA AIRLINES MOBILE FLT',
      merchant: 'Delta Air Lines',
      amount: 275.00,
      type: 'expense',
      category: 'Travel & Hospitality',
      confidence: 1.0,
      explanation: 'Commercial aviation ticket purchasing.'
    },
    {
      id: 'ag-8',
      date: '2026-02-12',
      description: 'REVOLUT CASH TOP-UP',
      merchant: 'Revolut Banking',
      amount: 100.00,
      type: 'expense',
      category: 'Other / Uncategorized',
      confidence: 0.75,
      explanation: 'Multi-currency mobile card financial transfer.'
    },
    {
      id: 'ag-9',
      date: '2026-02-14',
      description: 'OLIVE GARDEN ITALIAN FOOD',
      merchant: 'Olive Garden',
      amount: 124.30,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 0.98,
      explanation: 'Italian dining and family restaurant.'
    },
    {
      id: 'ag-10',
      date: '2026-02-15',
      description: 'SUBWAY RIDE NYC TRANSIT',
      merchant: 'MTA NYC Transit',
      amount: 5.80,
      type: 'expense',
      category: 'Auto & Transport',
      confidence: 0.95,
      explanation: 'City subway public transportation rail fare.'
    }
  ],
  'wells-fargo': [
    {
      id: 'wf-1',
      date: '2026-03-01',
      description: 'STREAK APARTMENT RENTAL RNT',
      merchant: 'Streak Landlord Properties',
      amount: 1800.00,
      type: 'expense',
      category: 'Housing & Rent',
      confidence: 1.0,
      explanation: 'Apartment monthly rental lease invoice payment.'
    },
    {
      id: 'wf-2',
      date: '2026-03-03',
      description: 'EMPLOYER DEPOSIT - SALARY',
      merchant: 'Corporate Biweekly Pay',
      amount: 3800.00,
      type: 'income',
      category: 'Income & Salary',
      confidence: 0.99,
      explanation: 'Primary employment income stream direct deposit.'
    },
    {
      id: 'wf-3',
      date: '2026-03-06',
      description: 'CONEDISON POWER HEAT ENERGY',
      merchant: 'ConEd Power',
      amount: 168.10,
      type: 'expense',
      category: 'Utilities & Bills',
      confidence: 0.99,
      explanation: 'Electrical utility and household power grid services.'
    },
    {
      id: 'wf-4',
      date: '2026-03-08',
      description: 'SPECTRUM ISP BROADBAND COMM',
      merchant: 'Spectrum Cable Internet',
      amount: 79.99,
      type: 'expense',
      category: 'Utilities & Bills',
      confidence: 0.98,
      explanation: 'Monthly broadband internet data plan.'
    },
    {
      id: 'wf-5',
      date: '2026-03-12',
      description: 'CVS RETAIL MEDICAL STORE',
      merchant: 'CVS Pharmacy',
      amount: 34.50,
      type: 'expense',
      category: 'Healthcare & Medical',
      confidence: 0.95,
      explanation: 'Over-the-counter medicine and pharmacy goods.'
    },
    {
      id: 'wf-6',
      date: '2026-03-15',
      description: 'UBER* EATS MEAL DELIVERY',
      merchant: 'Uber Eats',
      amount: 46.80,
      type: 'expense',
      category: 'Food & Dining',
      confidence: 0.99,
      explanation: 'On-demand food delivery order.'
    },
    {
      id: 'wf-7',
      date: '2026-03-18',
      description: 'CHEVRON STATION AUTO FUEL',
      merchant: 'Chevron Fuel',
      amount: 48.00,
      type: 'expense',
      category: 'Auto & Transport',
      confidence: 0.98,
      explanation: 'Standard automobile fuel station payment.'
    },
    {
      id: 'wf-8',
      date: '2026-03-20',
      description: 'TARGET STORES SUPERCENTER',
      merchant: 'Target Store',
      amount: 134.50,
      type: 'expense',
      category: 'Shopping & Retail',
      confidence: 0.93,
      explanation: 'Mixed goods and general merchandise cart purchase.'
    },
    {
      id: 'wf-9',
      date: '2026-03-24',
      description: 'APPLE SERVICES BILL MON',
      merchant: 'Apple Cloud Subscription',
      amount: 9.99,
      type: 'expense',
      category: 'Entertainment & Leisure',
      confidence: 0.91,
      explanation: 'Monthly iCloud, Music, or Arcade cloud services.'
    },
    {
      id: 'wf-10',
      date: '2026-03-28',
      description: 'NINTENDO ONLINE DIGITAL SHOP',
      merchant: 'Nintendo eShop',
      amount: 19.50,
      type: 'expense',
      category: 'Entertainment & Leisure',
      confidence: 0.94,
      explanation: 'Video game portal console digital asset acquire.'
    }
  ]
};

export const DEFAULT_BUDGETS = [
  { category: 'Food & Dining', limit: 400 },
  { category: 'Shopping & Retail', limit: 300 },
  { category: 'Groceries', limit: 500 },
  { category: 'Utilities & Bills', limit: 350 },
  { category: 'Housing & Rent', limit: 2000 },
  { category: 'Auto & Transport', limit: 250 },
  { category: 'Entertainment & Leisure', limit: 200 },
  { category: 'Healthcare & Medical', limit: 150 },
  { category: 'Travel & Hospitality', limit: 600 }
];
