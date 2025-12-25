import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getLivestockCollection, getShedsCollection } from '@backend/database/collections';
import { Livestock, UpdateLivestockData } from '../../../../types/livestock';
import { DbWrapper } from '@backend/database/db-wrapper';
import { withErrorHandler, ApiError } from '@backend/utils/error-handler';

// PUT /api/livestock/[id]
export const PUT = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const collection = await getLivestockCollection();
  const db = new DbWrapper<Livestock>(collection);
  const updateData: UpdateLivestockData = await request.json();
  const { id } = await params;
  
  // Remove id from updateData if present
  const { id: _, ...updateFields } = updateData;
  
  // Clean and validate update fields
  const cleanedUpdate: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  
  if (updateFields.tag !== undefined) {
    if (!updateFields.tag || typeof updateFields.tag !== 'string') {
      throw new ApiError('Tag is required and must be a string', 400);
    }
    cleanedUpdate.tag = updateFields.tag.trim();
  }
  
  if (updateFields.breed !== undefined) {
    if (!updateFields.breed || typeof updateFields.breed !== 'string') {
      throw new ApiError('Breed is required and must be a string', 400);
    }
    cleanedUpdate.breed = updateFields.breed.trim();
  }
  
  if (updateFields.ageWeeks !== undefined) {
    if (typeof updateFields.ageWeeks !== 'number' || updateFields.ageWeeks < 0) {
      throw new ApiError('ageWeeks must be a non-negative number', 400);
    }
    cleanedUpdate.ageWeeks = updateFields.ageWeeks;
  }
  
  if (updateFields.count !== undefined) {
    if (typeof updateFields.count !== 'number' || updateFields.count <= 0) {
      throw new ApiError('count must be a positive number', 400);
    }
    cleanedUpdate.count = updateFields.count;
  }
  
  if (updateFields.healthStatus !== undefined) {
    if (!['Healthy', 'Sick', 'Quarantined'].includes(updateFields.healthStatus)) {
      throw new ApiError('Invalid healthStatus. Must be Healthy, Sick, or Quarantined', 400);
    }
    cleanedUpdate.healthStatus = updateFields.healthStatus;
  }
  
  if (updateFields.arrivalDate !== undefined) {
    cleanedUpdate.arrivalDate = updateFields.arrivalDate;
  }
  
  // Handle optional shedId
  if (updateFields.shedId !== undefined) {
    if (updateFields.shedId && typeof updateFields.shedId === 'string' && updateFields.shedId.trim()) {
      try {
        const shedsCollection = await getShedsCollection();
        const shed = await shedsCollection.findOne({ _id: new ObjectId(updateFields.shedId.trim()) });
        if (shed) {
          cleanedUpdate.shedId = updateFields.shedId.trim();
          cleanedUpdate.shedName = shed.name;
        } else {
          // If shed doesn't exist, remove shedId
          cleanedUpdate.shedId = null;
          cleanedUpdate.shedName = null;
        }
      } catch (error) {
        // Invalid ObjectId format, remove shedId
        cleanedUpdate.shedId = null;
        cleanedUpdate.shedName = null;
      }
    } else {
      // Empty string or undefined, remove shedId
      cleanedUpdate.shedId = null;
      cleanedUpdate.shedName = null;
    }
  }
  
  if (updateFields.notes !== undefined) {
    cleanedUpdate.notes = updateFields.notes && typeof updateFields.notes === 'string' && updateFields.notes.trim() 
      ? updateFields.notes.trim() 
      : null;
  }
  
  const result = await db.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: cleanedUpdate,
    },
    { returnDocument: 'after' }
  );
  
  if (!result || !result.value) {
    throw new ApiError('Livestock record not found', 404);
  }
  
  const updatedLivestock = DbWrapper.toApiResponse(result.value) as Livestock;
  
  return NextResponse.json(updatedLivestock);
});

// DELETE /api/livestock/[id]
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const collection = await getLivestockCollection();
  const db = new DbWrapper<Livestock>(collection);
  const { id } = await params;
  
  const result = await db.deleteOne({ _id: new ObjectId(id) });
  
  if (result.deletedCount === 0) {
    throw new ApiError('Livestock record not found', 404);
  }
  
  return NextResponse.json({ message: 'Livestock record deleted successfully' });
});

