import { NextResponse } from 'next/server';
import { getLivestockCollection } from '@backend/database/collections';
import { DbWrapper } from '@backend/database/db-wrapper';
import { Livestock } from '@/types/livestock';

export async function GET() {
  try {
    const collection = await getLivestockCollection();
    const db = new DbWrapper<Livestock>(collection);
    
    // Test connection
    const count = await db.countDocuments({});
    
    return NextResponse.json({
      success: true,
      message: 'Livestock collection is accessible',
      count,
    });
  } catch (error) {
    console.error('Test error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to access livestock collection',
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

