import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = request.headers.get('host') || '';
  
  // Extract subdomain
  // For localhost: subdomain.localhost:3001
  // For lvh.me: subdomain.lvh.me:3001
  // For production: subdomain.yourdomain.com
  
  const hostParts = hostname.split('.');
  let subdomain = '';
  
  // Check if we have a subdomain
  if (hostname.includes('localhost')) {
    // Format: subdomain.localhost:3001
    const parts = hostname.split('.');
    if (parts.length > 1 && parts[0] !== 'localhost') {
      subdomain = parts[0];
    }
  } else if (hostname.includes('lvh.me')) {
    // Format: subdomain.lvh.me:3001
    const parts = hostname.split('.');
    if (parts.length > 2 && parts[0] !== 'www') {
      subdomain = parts[0];
    }
  } else {
    // Production: subdomain.yourdomain.com
    // Assuming your main domain has at least 2 parts (domain.com)
    if (hostParts.length >= 3 && hostParts[0] !== 'www') {
      subdomain = hostParts[0];
    }
  }
  
  // Add subdomain to request headers so we can access it in the app
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-subdomain', subdomain);
  
  // Rewrite the URL to include the subdomain as a header
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  
  // Also set it as a cookie for client-side access
  if (subdomain) {
    response.cookies.set('subdomain', subdomain, {
      path: '/',
      sameSite: 'lax',
    });
  } else {
    response.cookies.delete('subdomain');
  }
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.svg|.*\\.png|.*\\.jpg).*)',
  ],
};

