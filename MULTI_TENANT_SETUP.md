# Multi-Tenant Frontend Setup Guide

## Overview

The frontend now supports multi-tenancy via subdomains. Each organisation can have its own subdomain with a customized experience.

## How It Works

### 1. Subdomain Detection

The middleware (`src/middleware.ts`) automatically detects the subdomain from the URL:

- **Main Admin Portal**: `localhost:3001` or `lvh.me:3001`
- **Tenant Portal**: `acme.localhost:3001` or `acme.lvh.me:3001`

### 2. Tenant Context

The `TenantContext` (`src/context/TenantContext.tsx`) provides:
- Current subdomain
- Organisation ID
- Organisation name
- `isMultiTenant` flag

### 3. UI Customization

**Main Admin Portal** (no subdomain):
- Shows all menu items including "Organisations"
- Full admin access
- Manage all organisations

**Tenant Portal** (with subdomain):
- Hides "Organisations" menu
- Shows tenant header with org name
- Tenant-specific data only
- User management scoped to their org

## Testing Locally

### Option 1: Using lvh.me (Recommended)

`lvh.me` is a free service that resolves to `127.0.0.1` (localhost) and supports subdomains.

**Step 1**: Create an organisation with a subdomain (e.g., "acme")

```bash
# Main portal
http://localhost:3001/organisations
```

**Step 2**: Access the tenant portal

```bash
# Tenant portal
http://acme.lvh.me:3001
```

### Option 2: Using .localhost

Modern browsers support `.localhost` subdomains natively:

```bash
# Main portal
http://localhost:3001

# Tenant portal
http://acme.localhost:3001
```

### Option 3: Using /etc/hosts (Manual)

Add entries to `/etc/hosts`:

```bash
sudo nano /etc/hosts
```

Add:
```
127.0.0.1 acme.localhost
127.0.0.1 contoso.localhost
```

Then access:
```bash
http://acme.localhost:3001
http://contoso.localhost:3001
```

## Usage Example

### 1. Create Organisations

Go to the main admin portal:
```
http://localhost:3001/organisations
```

Create organisations with subdomains:
- **Name**: Acme Corp, **Subdomain**: acme
- **Name**: Contoso Ltd, **Subdomain**: contoso

### 2. Access Tenant Portals

Each organisation now has its own portal:

```bash
# Acme Corp's portal
http://acme.lvh.me:3001

# Contoso Ltd's portal
http://contoso.lvh.me:3001
```

### 3. Tenant Experience

When users visit `acme.lvh.me:3001`:
1. Middleware detects subdomain "acme"
2. Sets tenant context
3. UI shows:
   - Tenant header with "Acme Corp"
   - Filtered menu (no "Organisations")
   - Tenant-specific data

## Code Examples

### Using Tenant Context in Components

```tsx
"use client";
import { useTenant } from "@/context/TenantContext";

export default function MyComponent() {
  const { subdomain, organisationName, isMultiTenant } = useTenant();

  if (isMultiTenant) {
    return <div>Welcome to {organisationName}!</div>;
  }

  return <div>Admin Portal</div>;
}
```

### Conditional Rendering Based on Tenant

```tsx
import { useTenant } from "@/context/TenantContext";

export default function Dashboard() {
  const { isMultiTenant } = useTenant();

  return (
    <div>
      {!isMultiTenant && (
        <div>
          {/* Only show in main admin portal */}
          <h2>All Organisations</h2>
        </div>
      )}
      
      {isMultiTenant && (
        <div>
          {/* Only show in tenant portals */}
          <h2>Your Organisation Dashboard</h2>
        </div>
      )}
    </div>
  );
}
```

### Making API Calls with Tenant Context

```tsx
import { useTenant } from "@/context/TenantContext";

export default function Users() {
  const { subdomain } = useTenant();

  const fetchUsers = async () => {
    // Backend will automatically scope to this tenant
    const response = await fetch(`${API_URL}/api/users`, {
      headers: {
        'X-Tenant-Subdomain': subdomain || '',
      },
    });
    return response.json();
  };

  // ...
}
```

## Architecture

### Files Added/Modified

1. **`src/middleware.ts`**
   - Detects subdomain from hostname
   - Sets cookie and header for subdomain
   - Runs on every request

2. **`src/context/TenantContext.tsx`**
   - Provides tenant context to all components
   - Reads subdomain from cookie
   - Manages organisation state

3. **`src/components/tenant/TenantHeader.tsx`**
   - Displays current organisation in sidebar
   - Only shows in multi-tenant mode

4. **`src/layout/AppSidebar.tsx`**
   - Integrated TenantHeader
   - Conditionally filters menu based on `isMultiTenant`

5. **`src/app/layout.tsx`**
   - Added TenantProvider wrapper

## Security Considerations

### Backend Integration

The backend should:
1. **Validate subdomain**: Ensure the subdomain exists and is active
2. **Set tenant from user**: Use authenticated user's organisation (not client-provided subdomain)
3. **Scope all queries**: Automatically filter data by tenant

Example backend flow:
```ruby
# In ApplicationController
def set_tenant_from_user
  return unless user_signed_in?
  
  if current_user.organisation
    ActsAsTenant.current_tenant = current_user.organisation
    verify_subdomain_matches_user_org # Security check
  else
    render json: { error: 'User must belong to an organisation' }, status: :forbidden
  end
end

def verify_subdomain_matches_user_org
  subdomain = request.subdomain
  return if subdomain.blank?
  
  # Ensure user's org matches the subdomain
  unless current_user.organisation.subdomain == subdomain
    sign_out current_user
    redirect_to root_url(subdomain: false)
  end
end
```

### Important Security Rules

1. **Never trust client-provided tenant info for data scoping**
   - ❌ `Organisation.find_by(subdomain: params[:subdomain])`
   - ✅ `current_user.organisation`

2. **Always verify user belongs to the tenant**
   - Check that authenticated user's org matches the subdomain

3. **Log tenant access**
   - Monitor which users access which tenants
   - Detect potential cross-tenant access attempts

## Production Deployment

### DNS Setup

For production with custom domain (e.g., `yourdomain.com`):

1. **Add wildcard DNS record**:
   ```
   *.yourdomain.com → Your server IP
   ```

2. **SSL Certificate**:
   - Use wildcard SSL: `*.yourdomain.com`
   - Or use Let's Encrypt with wildcard support

3. **Update middleware**:
   - The middleware already handles production domains
   - Ensure your main domain has 2+ parts (e.g., `domain.com`)

### Environment Variables

```env
# Frontend
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_MAIN_DOMAIN=yourdomain.com

# Backend
FRONTEND_URL=https://yourdomain.com
```

## Troubleshooting

### Issue: Subdomain not detected

**Solution**: Check that you're using the correct format:
- ✅ `acme.lvh.me:3001`
- ✅ `acme.localhost:3001`
- ❌ `localhost:3001/acme` (path, not subdomain)

### Issue: Tenant header not showing

**Solution**: 
1. Check browser console for errors
2. Verify cookie is set: Check Developer Tools → Application → Cookies
3. Ensure middleware is running: Check `src/middleware.ts`

### Issue: Menu items not filtering

**Solution**:
1. Check `isMultiTenant` value in TenantContext
2. Verify subdomain is set correctly
3. Check console logs in `AppSidebar.tsx`

### Issue: CORS errors with subdomain

**Solution**: Update backend CORS config:
```ruby
# config/initializers/cors.rb
allowed_origins = [
  'http://localhost:3001',
  'http://*.localhost:3001',
  'http://*.lvh.me:3001',
  ENV['FRONTEND_URL']
].compact
```

## Next Steps

### Recommended Enhancements

1. **Tenant-Specific Branding**
   - Custom logos per organisation
   - Custom colors/themes
   - Custom domain support

2. **API Integration**
   - Pass tenant context to all API calls
   - Backend validates and scopes data by tenant

3. **User Authentication**
   - Restrict users to their organisation's subdomain
   - Redirect to correct subdomain after login

4. **Tenant Dashboard**
   - Organisation-specific home page
   - Tenant analytics and metrics
   - Tenant settings management

## Questions?

- Check the backend guide: `/Users/kennethliang/work/operatorhq-backend/MULTI_TENANCY_GUIDE.md`
- Review the TenantContext: `src/context/TenantContext.tsx`
- Inspect middleware: `src/middleware.ts`

---

**Your frontend is now multi-tenant ready!** 🎉

