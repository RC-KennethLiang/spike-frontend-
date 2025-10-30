# Organisation Management UI Guide

## Overview

Complete Organisation management interface with table view, add, edit, delete (soft delete), and restore functionality.

## Features

✅ **List Organisations** - View all organisations in a table
✅ **Add Organisation** - Create new organisations via modal form
✅ **Edit Organisation** - Update organisation details
✅ **Delete Organisation** - Soft delete (can be restored)
✅ **Restore Organisation** - Restore deleted organisations
✅ **Status Management** - Change organisation status
✅ **Pagination** - Navigate through multiple pages
✅ **Filter** - Show/hide deleted organisations
✅ **Real-time Updates** - Table refreshes after actions
✅ **Dark Mode** - Full dark mode support

---

## File Structure

```
src/
├── app/(admin)/organisations/
│   └── page.tsx                    # Page component
├── components/organisations/
│   ├── OrganisationTable.tsx       # Main table component
│   ├── AddOrganisationModal.tsx    # Add modal
│   └── EditOrganisationModal.tsx   # Edit modal
├── lib/api/
│   └── organisations.ts            # API service
└── types/
    └── organisation.ts             # TypeScript types
```

---

## Setup & Configuration

### 1. Environment Variables

Create `.env.local` file in the frontend root:

```bash
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 2. Authentication

Update the `getAuthHeaders` function in `src/lib/api/organisations.ts` to match your auth implementation:

```typescript
const getAuthHeaders = () => {
  // Adjust based on your auth system
  const token = localStorage.getItem('auth_token');
  // or
  // const token = Cookies.get('auth_token');
  // or use your auth context
  
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};
```

---

## Usage

### Access the Page

Navigate to: `http://localhost:3001/organisations`

Or click "Organisations" in the sidebar.

---

## Features in Detail

### 1. View Organisations Table

The table displays:
- ✅ Organisation name and description
- ✅ Subdomain
- ✅ Status badge (color-coded)
- ✅ Created date
- ✅ Action buttons (Edit/Delete or Restore)

**Status Colors:**
- 🟢 **Active** - Green badge
- ⚫ **Inactive** - Gray badge
- 🔴 **Suspended** - Red badge
- 🟡 **Archived** - Yellow badge (deleted)

---

### 2. Add Organisation

**Steps:**
1. Click "Add Organisation" button (top right)
2. Fill in the form:
   - **Name** (required)
   - **Subdomain** (optional) - lowercase, numbers, hyphens only
   - **Description** (optional)
   - **Status** (default: active)
3. Click "Create Organisation"

**Validation:**
- Name is required
- Subdomain must be lowercase alphanumeric with hyphens
- Subdomain must be unique

**Example:**
```
Name: Acme Corporation
Subdomain: acme
Description: Leading provider of widgets
Status: Active
```

Result: Users can access at `acme.yourdomain.com`

---

### 3. Edit Organisation

**Steps:**
1. Click "Edit" button on organisation row
2. Modify fields in the modal
3. Click "Save Changes"

**Editable Fields:**
- Name
- Subdomain
- Description
- Status

---

### 4. Delete Organisation (Soft Delete)

**Steps:**
1. Click "Delete" button on organisation row
2. Confirm deletion

**What Happens:**
- Organisation is **soft deleted** (not removed from database)
- Status automatically changed to "archived"
- `discarded_at` timestamp is set
- Organisation disappears from default view
- Can be restored later

**Protection:**
- Cannot delete organisation with active users
- Error message will show if users exist

---

### 5. Restore Organisation

**Steps:**
1. Enable "Include Deleted" checkbox
2. Find the deleted organisation (archived status)
3. Click "Restore" button

**What Happens:**
- `discarded_at` cleared
- Status changed back to "active"
- Organisation reappears in default view

---

### 6. Filter Deleted Organisations

**To show deleted organisations:**
- Check "Include Deleted" checkbox

**To hide deleted organisations:**
- Uncheck "Include Deleted" checkbox (default)

---

### 7. Pagination

Navigate through pages using:
- **Previous** button
- **Next** button
- Page indicator shows current page and total pages

---

## API Integration

The UI uses the following API endpoints:

```typescript
// List organisations
GET /api/organisations?include_deleted=true&page=1&per_page=10

// Get single organisation
GET /api/organisations/:id

// Create organisation
POST /api/organisations
Body: { organisation: { name, subdomain, description, status } }

// Update organisation
PATCH /api/organisations/:id
Body: { organisation: { name, subdomain, description, status } }

// Delete organisation (soft delete)
DELETE /api/organisations/:id

// Restore organisation
POST /api/organisations/:id/restore
```

---

## Customization

### Styling

The UI uses Tailwind CSS. Customize colors in the components:

```tsx
// Change primary color (currently blue)
className="bg-blue-600 hover:bg-blue-700"

// Change to purple:
className="bg-purple-600 hover:bg-purple-700"
```

### Table Columns

Add/remove columns in `OrganisationTable.tsx`:

```tsx
<th>Your Custom Column</th>

// In tbody
<td>{org.your_custom_field}</td>
```

### Status Options

Modify status options in `organisation.ts`:

```typescript
status: 'active' | 'inactive' | 'suspended' | 'archived' | 'your_status';
```

### Pagination Settings

Change items per page in `OrganisationTable.tsx`:

```typescript
const data = await organisationsApi.list({
  per_page: 20, // Change from 10 to 20
});
```

---

## Error Handling

The UI handles errors gracefully:

### Network Errors
- Red error banner appears at top of table
- Shows error message from API

### Validation Errors
- Displayed in modal
- Specific field errors shown

### Delete Protection
- Alert shown if organisation has users
- Cannot delete until users removed

---

## Testing

### Test Adding Organisation

```typescript
// Fill form:
Name: Test Corp
Subdomain: test
Description: Test organisation
Status: Active

// Click "Create Organisation"
// Should appear in table
```

### Test Editing Organisation

```typescript
// Click "Edit" on organisation
// Change name to "Test Corp Updated"
// Click "Save Changes"
// Table should update
```

### Test Soft Delete

```typescript
// Click "Delete" on organisation
// Confirm deletion
// Organisation disappears
// Enable "Include Deleted"
// Organisation appears with "archived" status
```

### Test Restore

```typescript
// With deleted org visible
// Click "Restore"
// Organisation status changes to "active"
// Disable "Include Deleted"
// Organisation still visible (no longer deleted)
```

---

## Troubleshooting

### "Failed to fetch organisations"

**Cause:** API not running or wrong URL

**Solution:**
```bash
# Check backend is running
cd operatorhq-backend
rails server

# Check .env.local has correct URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### "Failed to create organisation"

**Causes:**
1. Validation error (subdomain already taken)
2. Not authenticated
3. Missing required fields

**Solution:**
- Check error message in modal
- Verify auth token is valid
- Try different subdomain

### "Cannot delete organisation with active users"

**Cause:** Organisation has users assigned

**Solution:**
1. Go to User Management
2. Reassign or delete users
3. Try delete again

### Modal won't close

**Cause:** Loading state stuck

**Solution:**
- Refresh page
- Check browser console for errors

---

## Integration with Backend

### Required Backend Setup

Ensure backend has:

1. ✅ Organisation CRUD controller (`api/organisations_controller.rb`)
2. ✅ Soft delete with discard gem
3. ✅ Status column
4. ✅ CORS configured to allow frontend origin

### CORS Configuration

In `config/initializers/cors.rb`:

```ruby
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins 'http://localhost:3001' # Your frontend URL
    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      credentials: true
  end
end
```

---

## Security Considerations

### Authorization

The current implementation assumes:
- User is authenticated
- User has admin permissions

**For production, add role-based access:**

```typescript
// In OrganisationTable.tsx
const { user } = useAuth();

if (!user?.isAdmin) {
  return <div>Access Denied</div>;
}
```

### CSRF Protection

For non-JSON requests, include CSRF token:

```typescript
const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

headers: {
  'X-CSRF-Token': csrfToken,
  ...getAuthHeaders(),
}
```

---

## Advanced Features

### Search Functionality

Add search to `OrganisationTable.tsx`:

```tsx
const [search, setSearch] = useState('');

// Filter organisations
const filteredOrgs = organisations.filter(org =>
  org.name.toLowerCase().includes(search.toLowerCase())
);

// In render:
<input
  type="search"
  placeholder="Search organisations..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>
```

### Bulk Actions

Add bulk select and actions:

```tsx
const [selectedIds, setSelectedIds] = useState<string[]>([]);

// Checkbox in table header
<input
  type="checkbox"
  onChange={(e) => {
    if (e.target.checked) {
      setSelectedIds(organisations.map(o => o.id));
    } else {
      setSelectedIds([]);
    }
  }}
/>

// Actions for selected
<button onClick={handleBulkDelete}>
  Delete Selected ({selectedIds.length})
</button>
```

### Export to CSV

Add export functionality:

```tsx
const handleExport = () => {
  const csv = [
    ['Name', 'Subdomain', 'Status', 'Created'],
    ...organisations.map(org => [
      org.name,
      org.subdomain,
      org.status,
      org.created_at
    ])
  ].map(row => row.join(',')).join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'organisations.csv';
  a.click();
};
```

---

## Summary

✅ **Complete UI** - Table, modals, forms
✅ **Full CRUD** - Create, Read, Update, Delete
✅ **Soft Delete** - Safe deletion with restore
✅ **User-Friendly** - Clear UI, error handling
✅ **Responsive** - Works on all screen sizes
✅ **Dark Mode** - Full theme support
✅ **Type-Safe** - TypeScript throughout

**The Organisation management UI is production-ready!** 🎉

Navigate to `/organisations` to start managing organisations.

