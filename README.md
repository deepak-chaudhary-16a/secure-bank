# Secure Bank — Bank Management System (MERN)

Full-stack banking web app: **MongoDB · Express · React (Vite) · Node.js**.

## Features
**Customer:** register/login (JWT + bcrypt) · 4-digit transaction PIN · multiple savings/current accounts · add money / withdraw ·
instant transfers with receiver-name lookup, daily limit & auto-reversal · saved payees · transaction history with search, filters,
pagination, receipt print & CSV export · spending charts (cash-flow + category donut) · debit/credit cards (flip card, block, online/international toggles, limit) ·
loans (EMI calculator, apply, EMI payment) · fixed deposits (live maturity preview, premature close) · bill payments (8 billers) ·
notifications · KYC (PAN/Aadhaar) · change password/PIN · dark/light theme · responsive (mobile bottom-nav).

**Admin:** dashboard stats · approve/reject loans (auto-disburses) · verify KYC · block users · freeze accounts · live activity.

## Run locally
Requirements: Node 18+, MongoDB running locally (or an Atlas URI).
```bash
# 1. backend
cd server
npm install
cp .env.example .env      # edit MONGO_URI / JWT_SECRET if needed
npm run seed              # demo data
npm run dev               # http://localhost:5000

# 2. frontend (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```
**Demo logins** (after seed): `demo@Secure Bank.com / demo123` (PIN 1234) · `priya@Secure Bank.com / demo123` · admin `admin@Secure Bank.com / admin123`.

## Structure
```
server/  config · models (User, Account, Transaction, Loan, Card, FixedDeposit, Beneficiary, Notification)
         routes (auth, accounts, transfer, transactions, loans, cards, deposits, bills, notifications, admin)
         utils/ledger.js  -> atomic debit/credit (balance check + update in ONE query, no overdraw race)
client/  src/pages (Landing, Auth, Dashboard, Accounts, Transfer, Transactions, Cards, Loans, Deposits, Bills, Payees, Profile, Admin)
         src/components (Layout, ui, charts) · styles.css (custom design system, no UI library)
```

## API overview
`POST /api/auth/register|login` · `GET /api/accounts` · `POST /api/transfer` · `GET /api/transactions[/summary|/export]` ·
`/api/loans` · `/api/cards` · `/api/deposits` · `/api/bills/pay` · `/api/beneficiaries` · `/api/notifications` · `/api/admin/*`

## Notes for viva
- Money safety: `findOneAndUpdate({balance:{$gte:amt}}, {$inc:{balance:-amt}})` makes debit atomic; if the credit leg fails, the debit is reversed.
- Passwords and PINs are bcrypt-hashed; routes are protected by JWT middleware + role check for admin.
- Demo project: card numbers/CVV are random and not real payment data.
