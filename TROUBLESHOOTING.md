# Troubleshooting Guide

## Error: "Unexpected token '<', '<!DOCTYPE'... is not valid JSON"

This error means the backend is returning HTML instead of JSON.

### Quick Fix Steps:

### 1. ✅ **Restart Rails Server**

CORS changes require server restart:

```bash
# Stop the server (Ctrl+C)
# Then restart:
cd /Users/kennethliang/work/operatorhq-backend
rails server
```

### 2. ✅ **Check Backend is Running**

Verify backend is accessible:

```bash
# Test in browser or curl:
curl http://localhost:3000/up

# Should return: OK or status: "ok"
```

### 3. ✅ **Check CORS Configuration**

File: `operatorhq-backend/config/initializers/cors.rb`

Should include:
```ruby
'http://localhost:3001',  # Next.js frontend
```

### 4. ✅ **Verify API Endpoint**

Test the organisations endpoint:

```bash
# List organisations
curl http://localhost:3000/api/organisations

# Should return JSON with organisations array
```

### 5. ✅ **Check Frontend API URL**

File: `OPT-HQ-Frontend/.env.local`

Should contain:
```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

If file doesn't exist, create it!

### 6. ✅ **Check Browser Console**

Open browser DevTools (F12):
- Go to **Network** tab
- Try creating organisation
- Check the request:
  - URL should be: `http://localhost:3000/api/organisations`
  - Method: POST
  - Status: Should be 200 or 201, not 404 or 500

### 7. ✅ **Check Rails Logs**

In terminal where Rails is running, check for errors:

```bash
# Look for:
# - Route errors
# - Authentication errors
# - Validation errors
```

---

## Other Common Errors

### "Failed to fetch"

**Cause:** Backend not running or wrong URL

**Fix:**
```bash
# Check backend is running:
curl http://localhost:3000/up

# Restart if needed:
rails server
```

### "CORS error" or "blocked by CORS policy"

**Cause:** CORS not configured properly

**Fix:**

1. Update `config/initializers/cors.rb`:
```ruby
origins 'http://localhost:3001'
```

2. Restart Rails server

### "401 Unauthorized"

**Cause:** Authentication required

**Fix:**

For development, we've disabled auth. If still seeing this:

```ruby
# In api/organisations_controller.rb
skip_before_action :authenticate_user!, if: -> { Rails.env.development? }
```

### Modal won't close

**Cause:** Loading state stuck

**Fix:**
- Refresh page
- Check browser console for errors

---

## Testing Endpoints

### Test with curl

```bash
# List organisations
curl http://localhost:3000/api/organisations

# Create organisation
curl -X POST http://localhost:3000/api/organisations \
  -H "Content-Type: application/json" \
  -d '{"organisation":{"name":"Test Corp","subdomain":"test"}}'

# Update organisation
curl -X PATCH http://localhost:3000/api/organisations/ORG_ID \
  -H "Content-Type: application/json" \
  -d '{"organisation":{"name":"Updated Name"}}'

# Delete organisation
curl -X DELETE http://localhost:3000/api/organisations/ORG_ID
```

### Test with Browser

Navigate to:
```
http://localhost:3000/api/organisations
```

Should see JSON response, not HTML.

---

## Complete Reset

If nothing works, try a complete reset:

### 1. Stop Everything

```bash
# Stop Rails server (Ctrl+C)
# Stop Next.js server (Ctrl+C)
```

### 2. Verify CORS

```bash
cd /Users/kennethliang/work/operatorhq-backend
cat config/initializers/cors.rb

# Should include:
# 'http://localhost:3001',
```

### 3. Restart Backend

```bash
cd /Users/kennethliang/work/operatorhq-backend
rails server
# Should start on port 3000
```

### 4. Create .env.local

```bash
cd /Users/kennethliang/work/OPT-HQ-Frontend

# Create .env.local file:
echo "NEXT_PUBLIC_API_URL=http://localhost:3000" > .env.local
```

### 5. Restart Frontend

```bash
cd /Users/kennethliang/work/OPT-HQ-Frontend
npm run dev
# Should start on port 3001
```

### 6. Test in Browser

Navigate to:
```
http://localhost:3001/organisations
```

Try creating an organisation.

---

## Debug Checklist

- [ ] Rails server running on port 3000
- [ ] Next.js running on port 3001
- [ ] CORS includes `http://localhost:3001`
- [ ] Rails server restarted after CORS change
- [ ] `.env.local` exists with correct API URL
- [ ] Browser console shows no errors
- [ ] Network tab shows request going to correct URL
- [ ] Backend returns JSON (test with curl)

---

## Still Not Working?

### Check Rails Routes

```bash
cd /Users/kennethliang/work/operatorhq-backend
bin/rails routes | grep organisations

# Should show:
# api_organisations GET    /api/organisations
# api_organisations POST   /api/organisations
# etc.
```

### Check Rails Console

```bash
rails console

# Test creating organisation:
Organisation.create!(name: "Test", subdomain: "test")

# Should work without errors
```

### Check Logs

```bash
# Backend logs
tail -f log/development.log

# Look for errors when making requests
```

---

## Contact for Help

If still stuck, provide:
1. Browser console errors (screenshot)
2. Network tab request details (screenshot)
3. Rails server output (copy/paste)
4. Contents of `.env.local`

---

## Quick Reference

### Backend Running?
```bash
curl http://localhost:3000/up
```

### Frontend Running?
```bash
curl http://localhost:3001
```

### API Working?
```bash
curl http://localhost:3000/api/organisations
```

### CORS Configured?
```bash
grep -A 5 "localhost:3001" config/initializers/cors.rb
```

All should return successful responses!

