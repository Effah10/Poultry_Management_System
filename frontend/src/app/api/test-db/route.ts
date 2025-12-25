import { NextResponse } from 'next/server';
import { testConnection, getDatabase } from '@backend/database/mongodb';

/**
 * Test endpoint to verify MongoDB connection and show database info
 * GET /api/test-db
 */
export async function GET() {
  try {
    const isConnected = await testConnection();
    
    if (!isConnected) {
      return NextResponse.json(
        {
          success: false,
          message: 'Failed to connect to MongoDB',
        },
        { status: 500 }
      );
    }

    // Get database info
    const db = await getDatabase();
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    // Get document counts for each collection
    const collectionStats: Record<string, number> = {};
    for (const collectionName of collectionNames) {
      const count = await db.collection(collectionName).countDocuments();
      collectionStats[collectionName] = count;
    }
    
    return NextResponse.json({
      success: true,
      message: 'Successfully connected to MongoDB',
      database: db.databaseName,
      timestamp: new Date().toISOString(),
      collections: {
        count: collectionNames.length,
        names: collectionNames,
        stats: collectionStats
      }
    });
  } catch (error: any) {
    console.error('Database connection test error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Error testing database connection',
        error: error.message,
      },
      { status: 500 }
    );
  }
}

