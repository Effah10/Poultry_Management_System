import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getLivestockCollection } from '@backend/database/collections';
import { BulkDeleteRequest } from '../../../../types/livestock';
import { DbWrapper } from '@backend/database/db-wrapper';
import { withErrorHandler, ApiError } from '@backend/utils/error-handler';
import { Livestock } from '../../../../types/livestock';

// POST /api/livestock/bulk-delete
export const POST = withErrorHandler(async (request: NextRequest) => {
  const collection = await getLivestockCollection();
  const db = new DbWrapper<Livestock>(collection);
  const { ids }: BulkDeleteRequest = await request.json();
  
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    throw new ApiError('No IDs provided for bulk delete', 400);
  }
  
  // Convert string IDs to ObjectIds
  const objectIds = ids.map(id => {
    try {
      return new ObjectId(id);
    } catch (error) {
      throw new ApiError(`Invalid ID format: ${id}`, 400);
    }
  });
  
  // Delete all matching documents
  const result = await collection.deleteMany({
    _id: { $in: objectIds }
  });
  
  if (result.deletedCount === 0) {
    throw new ApiError('No records found to delete', 404);
  }
  
  return NextResponse.json({ 
    message: `Successfully deleted ${result.deletedCount} livestock record(s)`,
    deletedCount: result.deletedCount
  });
});

