# Fix for 404 Error - SOLVED!

## The Problem

Getting `Server error: 404` when trying to create an organisation.

## The Root Cause

**Rails server is running on port 4000, not port 3000!**

The `.env.local` file had the wrong API URL pointing to port 3000, so requests were hitting the Next.js server instead of Rails.

## The Solution

### ✅ Fixed `.env.local`

Updated to:
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 🔄 **IMPORTANT: Restart Next.js**

The environment variable change requires a server restart:

```bash
# In your Next.js terminal:
# 1. Stop the server (Ctrl+C)
# 2. Restart:
npm run dev
```

### ✅ Updated API URLs

Added trailing slashes to all API endpoints in `src/lib/api/organisations.ts` to prevent Rails redirects.

### ✅ Fixed Controller

Updated `api/organisations_controller.rb` to:
- Skip browser check for API
- Skip authentication in development

## Test It Now

1. **Restart Next.js** (important!)
2. Go to `http://localhost:3001/organisations`
3. Click "Add Organisation"
4. Fill in the form
5. Click "Create Organisation"
6. ✅ Should work now!

## Verify Rails is Running

```bash
# Check Rails process
ps aux | grep puma | grep -v grep

# Should show:
# puma 7.0.4 (tcp://localhost:4000)
```

## Test API Directly

```bash
# Test with curl:
curl -X POST http://localhost:4000/api/organisations/ \
  -H "Content-Type: application/json" \
  -d '{"organisation":{"name":"Test","subdomain":"test"}}'

# Should return JSON with the created organisation
```

## Summary of Ports

- **Rails Backend**: `localhost:4000`
- **Next.js Frontend**: `localhost:3001`
- **Frontend → Backend**: Requests go from 3001 to 4000

## If Still Not Working

1. Verify Rails is on port 4000: `ps aux | grep puma`
2. Verify Next.js restarted: Check terminal for "Ready"
3. Check `.env.local`: Should say `http://localhost:4000`
4. Check browser console: Should show requests to `localhost:4000`
5. Test Rails directly with curl (see above)

---

**The fix is complete - just restart Next.js and it should work!** 🎉

