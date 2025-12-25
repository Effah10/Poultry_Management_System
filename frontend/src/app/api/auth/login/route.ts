import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getCollection } from '@backend/database/mongodb';
import { generateToken } from '@backend/utils/jwt';
import { LoginRequest, UserResponse, AuthResponse } from '@/types/user';

const COLLECTIONS = {
  USERS: 'Users',
} as const;

export async function POST(request: NextRequest) {
  try {
    const data: LoginRequest = await request.json();
    const { email, password } = data;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const usersCollection = await getCollection(COLLECTIONS.USERS);

    // Find user by email
    const user = await usersCollection.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const userResponse: UserResponse = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
    };

    const authResponse: AuthResponse = {
      user: userResponse,
      token,
    };

    return NextResponse.json(authResponse);
  } catch (error: unknown) {
    console.error('Error logging in user:', error);
    return NextResponse.json(
      { message: 'Failed to login', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

