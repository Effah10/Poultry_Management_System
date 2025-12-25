import { NextResponse } from 'next/server';

export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500, isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function handleApiError(error: unknown): NextResponse {
  console.error('API Error:', error);
  console.error('Error details:', {
    name: error instanceof Error ? error.name : 'Unknown',
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
  });

  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        message: error.message,
        success: false,
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof Error) {
    // MongoDB errors
    if (error.name === 'MongoServerError' || error.name === 'MongoTimeoutError' || error.name === 'MongoError') {
      return NextResponse.json(
        {
          message: 'Database connection error. Please try again.',
          success: false,
          error: process.env.NODE_ENV === 'development' ? error.message : undefined,
        },
        { status: 503 }
      );
    }

    // Network/timeout errors
    if (error.message.includes('timeout') || error.message.includes('Timeout')) {
      return NextResponse.json(
        {
          message: 'Request timeout. Please try again.',
          success: false,
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        message: error.message || 'An unexpected error occurred',
        success: false,
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      message: 'An unexpected error occurred',
      success: false,
      error: process.env.NODE_ENV === 'development' ? String(error) : undefined,
    },
    { status: 500 }
  );
}

export function withErrorHandler<T extends any[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (error) {
      return handleApiError(error);
    }
  };
}

