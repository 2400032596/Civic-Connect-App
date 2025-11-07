# CivicConnect - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to `http://localhost:5173`

## 🔑 Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Citizen | citizen@civicconnect.com | any |
| Politician | politician@civicconnect.com | any |
| Moderator | moderator@civicconnect.com | any |
| Admin | admin@civicconnect.com | any |

## 🎯 What to Try

### As a Citizen
1. Login with citizen credentials
2. Click "Report Issue" in the sidebar
3. Fill out the form and submit an issue
4. Go to "My Issues" to see your submission

### As a Politician
1. Login with politician credentials
2. Click "All Issues" in the sidebar
3. Click "Respond to Issue" on any issue
4. Submit a public or private response
5. Update issue status using the dropdown

### As a Moderator
1. Login with moderator credentials
2. Click "Moderate Issues" in the sidebar
3. Review pending issues
4. Approve or reject with a reason

### As an Admin
1. Login with admin credentials
2. Click "Users" in the sidebar
3. Add, edit, or delete user accounts
4. View analytics on the dashboard

## 📁 Project Structure

```
src/
├── components/
│   ├── admin/          # Admin dashboard & user management
│   ├── citizen/        # Issue reporting & tracking
│   ├── moderator/      # Content moderation
│   ├── politician/     # Issue management & responses
│   ├── Layout.tsx      # Main layout wrapper
│   └── Login.tsx       # Authentication
├── contexts/
│   └── AuthContext.tsx # Authentication state
└── lib/
    └── supabase.ts     # Database client
```

## 🛠️ Available Commands

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run typecheck  # Check TypeScript types
npm run lint       # Run ESLint
```

## 💡 Key Features

- ✅ Role-based access control (4 user types)
- ✅ Real-time database with Supabase
- ✅ Content moderation workflow
- ✅ Public and private responses
- ✅ Issue status tracking
- ✅ Analytics dashboard
- ✅ Fully responsive design
- ✅ Type-safe with TypeScript

## 🔒 Security

- Row Level Security (RLS) policies at database level
- Role-based permissions throughout the application
- Content moderation before publication
- Secure authentication with Supabase

## 📱 Responsive Design

The application works seamlessly on:
- 📱 Mobile devices (320px+)
- 💻 Tablets (768px+)
- 🖥️ Desktop computers (1024px+)

## 🐛 Troubleshooting

**Problem**: Application won't start
```bash
# Solution: Reinstall dependencies
rm -rf node_modules
npm install
npm run dev
```

**Problem**: Database errors
- Check that `.env` file exists with Supabase credentials
- Verify database migrations have been applied

**Problem**: Login fails
- Use one of the demo credentials listed above
- Password can be anything for demo accounts

## 📚 Learn More

See `README.md` for comprehensive documentation including:
- Detailed feature descriptions
- API documentation
- Security features
- Deployment guide
- Contributing guidelines

## 🎉 You're All Set!

Start exploring CivicConnect and experience seamless civic engagement!
