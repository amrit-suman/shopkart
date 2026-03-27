# Frontend Structure - Updated with Authentication

```
frontend/src/
├── context/
│   ├── AuthContext.jsx          ✨ NEW - Auth state management
│   └── CartContext.jsx          (existing)
├── hooks/
│   ├── useAuth.js               ✨ NEW - Auth hook
│   ├── useCart.js               (existing)
│   └── useFetch.js              (existing)
├── pages/
│   ├── LoginPage.jsx            ✨ NEW - Login/Signup page
│   ├── LoginPage.module.css     ✨ NEW - Login styling
│   ├── HomePage.jsx             (existing)
│   ├── ProductDetailPage.jsx    (existing)
│   ├── CartPage.jsx             (existing)
│   ├── CheckoutPage.jsx         (existing)
│   └── OrderSuccessPage.jsx     (existing)
├── components/
│   ├── ProtectedRoute.jsx       ✨ NEW - Route protection
│   ├── layout/
│   │   ├── Navbar.jsx           📝 UPDATED - Added logout & username
│   │   ├── Navbar.module.css    📝 UPDATED - New button styles
│   │   ├── Toast.jsx            (existing)
│   │   └── Toast.module.css     (existing)
│   └── product/
│       ├── ProductCard.jsx      (existing)
│       └── ProductCard.module.css (existing)
├── App.jsx                       📝 UPDATED - Added auth routes & protection
├── main.jsx                      (existing)
└── index.css                     (existing)
```

## Key Changes

### New Components

- ✨ `AuthContext` - Provides global auth state
- ✨ `useAuth` hook - Access auth anywhere
- ✨ `LoginPage` - Beautiful login/signup UI
- ✨ `ProtectedRoute` - Protect pages from non-auth users

### Updated Components

- 📝 `Navbar` - Shows username + logout button when logged in
- 📝 `App.jsx` - Wraps all routes with auth protection

## User Flow

```
❌ Not Logged In
    ↓
→ /login (always accessible)
    ↓
Enter amrit / amrit
    ↓
✓ Logged In
    ↓
→ / (or any protected route)
    ↓
See Navbar with username + Logout
```

## Authentication is Persistent

- User data saved to `localStorage`
- Survives browser refresh
- Logout clears localStorage
