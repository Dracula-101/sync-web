# 🚀 Quick Start Guide

Get Sync running in 3 minutes!

## ✅ Prerequisites

- **Node.js 18+** and npm installed
- **Backend API** running on `http://localhost:8080`

## 📦 Installation

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

That's it! The app will open at **`http://localhost:5173`**

## 🔑 First Login

The app has login/signup pages ready. You'll need:

1. **Backend running** on port 8080
2. Valid credentials from your backend

### Test Account (if your backend has one):
```
Email: user@example.com
Password: ********
```

## 📱 Features You Can Test

### Authentication
- ✅ Visit `/login` - Clean login page (no search bar!)
- ✅ Toggle show/hide password
- ✅ Try wrong credentials - See error messages
- ✅ Visit `/signup` - Create new account

### After Login
- ✅ Home feed with trending/popular/latest tabs
- ✅ Upvote/downvote posts
- ✅ Dark mode toggle (top right)
- ✅ Search bar
- ✅ User menu dropdown

## 🐛 Troubleshooting

### Issue: "OPTIONS" requests instead of POST/GET

**Solution:** The Vite proxy is configured! Just ensure:
1. Backend is running on `http://localhost:8080`
2. You've restarted the dev server after changing `.env`

```bash
# Restart dev server
npm run dev
```

### Issue: "Network Error" or "Connection Refused"

**Cause:** Backend not running

**Solution:**
```bash
# Check if backend is running
curl http://localhost:8080/api/v1/system/health

# If not running, start your backend
```

### Issue: "CORS Error" (in production)

**Solution:** See [CORS_SETUP.md](./CORS_SETUP.md) for backend configuration

### Issue: Build errors

**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules dist
npm install
npm run build
```

## 🎨 Customization

### Change API URL

Edit `.env`:
```env
# Development (uses Vite proxy)
VITE_API_BASE_URL=/api/v1

# Production
VITE_API_BASE_URL=https://api.yourdomain.com/v1
```

### Change Theme Colors

Edit `tailwind.config.js`:
```javascript
colors: {
  'reddit-orange': '#FF4500',  // Change this
  'reddit-blue': '#0079D3',    // And this
}
```

## 📝 Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## 🔗 Important Files

- `.env` - Environment configuration
- `vite.config.ts` - Vite & proxy configuration
- `src/services/api.ts` - Axios configuration
- `src/App.tsx` - Main routing
- `CORS_SETUP.md` - Backend CORS guide

## 🎯 Next Steps

1. ✅ Test login/signup flow
2. ✅ Explore the home feed
3. ✅ Try dark mode
4. ✅ Check error handling
5. ✅ Review [README.md](./README.md) for full docs

## 💡 Pro Tips

- **Use React DevTools** to inspect state
- **Check Network tab** in browser DevTools for API calls
- **Check Console** for any errors
- **Use VS Code** with TypeScript for best experience

## 🆘 Need Help?

1. Check [CORS_SETUP.md](./CORS_SETUP.md) for CORS issues
2. Check [README.md](./README.md) for full documentation
3. Check browser console for error messages
4. Check Network tab for failed requests

---

**Happy coding! 🎉**
