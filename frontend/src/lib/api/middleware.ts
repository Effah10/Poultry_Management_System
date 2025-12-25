// DEPRECATED: This file is kept for backward compatibility
// Please use '@backend/middleware/auth' instead
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@backend/utils/jwt';

// Re-export from backend for backward compatibility
export { verifyAuth, withAuth, withRole } from '@backend/middleware/auth';

/**
 * Middleware to verify JWT token from request
 */
export async function verifyAuth(request: NextRequest): Promise<{ userId: string; email: string; role: string } | null> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);
  
  return payload;
}

/**
 * Middleware wrapper to protect routes
 */
export function withAuth(
  handler: (request: NextRequest, user: { userId: string; email: string; role: string }) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const user = await verifyAuth(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized', success: false },
        { status: 401 }
      );
    }

    return handler(request, user);
  };
}

/**
 * Middleware wrapper for role-based access control
 */
export function withRole(
  allowedRoles: string[],
  handler: (request: NextRequest, user: { userId: string; email: string; role: string }) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const user = await verifyAuth(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized', success: false },
        { status: 401 }
      );
    }

    if (!allowedRoles.includes(user.role)) {
      return NextResponse.json(
        { message: 'Forbidden - Insufficient permissions', success: false },
        { status: 403 }
      );
    }

    return handler(request, user);
  };
}

