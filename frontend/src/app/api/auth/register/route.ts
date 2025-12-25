import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getCollection } from '@backend/database/mongodb';
import { generateToken } from '@backend/utils/jwt';
import { RegisterRequest, UserResponse, AuthResponse } from '@/types/user';

const COLLECTIONS = {
  USERS: 'Users',
} as const;

export async function POST(request: NextRequest) {
  try {
    const data: RegisterRequest = await request.json();
    const { email, password, name, role = 'user' } = data;

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json(
        { message: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const usersCollection = await getCollection(COLLECTIONS.USERS);

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = {
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const result = await usersCollection.insertOne(newUser);

    // Generate token
    const token = generateToken({
      userId: result.insertedId.toString(),
      email: newUser.email,
      role: newUser.role,
    });

    const userResponse: UserResponse = {
      id: result.insertedId.toString(),
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      createdAt: newUser.createdAt,
    };

    const authResponse: AuthResponse = {
      user: userResponse,
      token,
    };

    return NextResponse.json(authResponse, { status: 201 });
  } catch (error: unknown) {
    console.error('Error registering user:', error);
    return NextResponse.json(
      { message: 'Failed to register user', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

