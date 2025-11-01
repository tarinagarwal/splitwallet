# Expense Tracker App

A beautiful dark-themed expense tracker app built with React Native Expo and Supabase.

## ✨ Features

- 🔐 Simple username/password authentication
- 💰 Create and manage multiple wallets
- 👥 Add members to wallets
- 💵 Add money deposits for specific members
- 📊 Track expenses and split them between members
- 📈 View total balance, expenses, and individual member balances
- 🎨 Beautiful dark theme with olive color family
- ☁️ Cloud sync with Supabase
- 📱 Works on iOS, Android, and Web

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd expense-tracker-app
npm install
```

### 2. Set Up Supabase

Follow the detailed guide in `SUPABASE_SETUP.md`:

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Get your Project URL and API key
3. Run the SQL schema from `supabase-schema.sql`
4. Update `src/config/supabase.js` with your credentials

### 3. Run the App

```bash
npm start
```

Then press:

- `a` for Android
- `i` for iOS (Mac only)
- `w` for Web

## 📖 How to Use

### Create Account

1. Open the app
2. Click "Sign Up"
3. Enter username and password
4. Done! No email verification needed

### Create a Wallet

1. Click the `+` button on home screen
2. Name your wallet (e.g., "Flat Expenses")
3. You're automatically the admin

### Add Members

1. Other users must sign up first
2. As admin, click "Add" in Members section
3. Enter their username
4. They can now access the wallet

### Add Money

1. Click "Add Money"
2. Enter amount and description
3. Select which member it's for
4. Their balance increases

### Add Expense

1. Click "Add Expense"
2. Enter amount and description
3. Select members to split between
4. App automatically divides the expense

### View Balances

- **Green balance** = Member contributed more than their share
- **Red balance** = Member owes money
- **Total Balance** = All deposits minus all expenses

## 🎨 Color Theme

Dark theme with olive family colors:

- Background: `#1a1d1a` (dark olive black)
- Cards: `#2d3328` (dark olive gray)
- Primary: `#6b7c59` (olive green)
- Accent: `#8b9d77` (light olive)
- Text: `#e8ede3` (light cream)

## 🗄️ Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Navigation**: React Navigation
- **Storage**: AsyncStorage for session management

## 📊 Database Structure

- **users** - User profiles
- **wallets** - Wallet information
- **wallet_members** - Wallet membership and balances
- **transactions** - All deposits and expenses

See `supabase-schema.sql` for complete schema.

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- Users can only access wallets they're members of
- Only admins can modify wallet settings
- All data encrypted in transit and at rest

## 📱 Example Usage

**Scenario:** 3 roommates sharing flat expenses

1. **John** creates account and wallet "Flat 101"
2. **Sarah** and **Mike** create accounts
3. **John** adds Sarah and Mike to wallet
4. **John** adds ₹3000 deposit for himself
5. **Sarah** adds ₹2000 deposit for herself
6. **Mike** adds ₹2500 deposit for himself
7. **John** adds ₹1500 expense for "Groceries" split between all 3
8. Each person's share: ₹500
9. Balances update automatically:
   - John: ₹2500 (3000 - 500)
   - Sarah: ₹1500 (2000 - 500)
   - Mike: ₹2000 (2500 - 500)

## 🆓 Free Tier

Supabase free tier includes:

- 500MB database
- 1GB file storage
- 2GB bandwidth
- 50,000 monthly active users
- Perfect for personal use!

## 📝 Files Structure

```
expense-tracker-app/
├── src/
│   ├── config/
│   │   └── supabase.js          # Supabase configuration
│   ├── screens/
│   │   ├── LoginScreen.js       # Auth screen
│   │   ├── HomeScreen.js        # Wallet list
│   │   └── WalletDetailScreen.js # Wallet details
│   ├── theme/
│   │   └── colors.js            # Color theme
│   └── utils/
│       ├── auth.js              # Auth functions
│       └── wallet.js            # Wallet operations
├── App.js                       # Main app component
├── supabase-schema.sql          # Database schema
├── SUPABASE_SETUP.md           # Setup guide
└── README.md                    # This file
```

## 🐛 Troubleshooting

**Can't connect to Supabase?**

- Check your internet connection
- Verify API keys in `src/config/supabase.js`
- Make sure Supabase project is active

**Can't create account?**

- Check Supabase dashboard for errors
- Verify SQL schema was run successfully
- Check RLS policies are enabled

**Can't see wallet?**

- Make sure you're added as a member
- Check wallet_members table in Supabase

## 📄 License

MIT

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

Built with ❤️ using React Native Expo and Supabase
