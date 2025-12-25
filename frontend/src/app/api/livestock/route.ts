import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getLivestockCollection, getShedsCollection } from '@backend/database/collections';
import { Livestock, CreateLivestockData, LivestockListResponse, BulkDeleteRequest } from '../../../types/livestock';
import { DbWrapper } from '@backend/database/db-wrapper';
import { withErrorHandler, ApiError } from '@backend/utils/error-handler';

// GET /api/livestock
export const GET = withErrorHandler(async (request: NextRequest) => {
  const collection = await getLivestockCollection();
  const db = new DbWrapper<Livestock>(collection);
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const q = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '10');
  const breed = searchParams.get('breed') || '';
  const shed = searchParams.get('shed') || '';
  const status = searchParams.get('status') || '';
  const sortBy = searchParams.get('sortBy') || 'arrivalDate';
  const sortOrder = searchParams.get('sortOrder') || 'desc';
  
  // Build MongoDB query
  const query: Record<string, unknown> = {};
  
  if (q) {
    query.$or = [
      { tag: { $regex: q, $options: 'i' } },
      { notes: { $regex: q, $options: 'i' } }
    ];
  }
  
  if (breed) {
    query.breed = breed;
  }
  
  if (shed) {
    query.shedId = shed;
  }
  
  if (status) {
    query.healthStatus = status;
  }
  
  // Build sort object
  const sort: Record<string, number> = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
  
  // Get total count and data in parallel
  const [total, livestock] = await Promise.all([
    db.countDocuments(query),
    db.find(query, { sort, skip: (page - 1) * pageSize, limit: pageSize })
  ]);
  
  // Convert ObjectId to string for JSON response
  const livestockWithStringIds = DbWrapper.toApiResponseArray(livestock) as Livestock[];
  
  const totalPages = Math.ceil(total / pageSize);
  
  const response: LivestockListResponse = {
    data: livestockWithStringIds,
    total,
    page,
    pageSize,
    totalPages,
  };
  
  return NextResponse.json(response);
});

// POST /api/livestock
export const POST = withErrorHandler(async (request: NextRequest) => {
  console.log('POST /api/livestock - Starting request');
  
  const collection = await getLivestockCollection();
  const db = new DbWrapper<Livestock>(collection);
  
  let newLivestockData: CreateLivestockData;
  try {
    const body = await request.json();
    console.log('Received data:', JSON.stringify(body, null, 2));
    newLivestockData = body;
  } catch (error) {
    console.error('JSON parse error:', error);
    throw new ApiError('Invalid JSON in request body', 400);
  }
  
  // Validate required fields
  if (!newLivestockData.tag || !newLivestockData.breed || !newLivestockData.arrivalDate) {
    throw new ApiError('Missing required fields: tag, breed, and arrivalDate are required', 400);
  }
  
  if (!newLivestockData.healthStatus || !['Healthy', 'Sick', 'Quarantined'].includes(newLivestockData.healthStatus)) {
    throw new ApiError('Invalid healthStatus. Must be Healthy, Sick, or Quarantined', 400);
  }
  
  if (typeof newLivestockData.ageWeeks !== 'number' || newLivestockData.ageWeeks < 0) {
    throw new ApiError('ageWeeks must be a non-negative number', 400);
  }
  
  if (typeof newLivestockData.count !== 'number' || newLivestockData.count <= 0) {
    throw new ApiError('count must be a positive number', 400);
  }
  
  // Clean up the data - remove empty strings and undefined values
  const cleanedData: Record<string, unknown> = {
    tag: typeof newLivestockData.tag === 'string' ? newLivestockData.tag.trim() : newLivestockData.tag,
    breed: typeof newLivestockData.breed === 'string' ? newLivestockData.breed.trim() : newLivestockData.breed,
    ageWeeks: newLivestockData.ageWeeks,
    count: newLivestockData.count,
    healthStatus: newLivestockData.healthStatus,
    arrivalDate: newLivestockData.arrivalDate,
    createdAt: new Date().toISOString(),
  };
  
  // Only include optional fields if they have values (shedId is optional)
  if (newLivestockData.shedId && typeof newLivestockData.shedId === 'string' && newLivestockData.shedId.trim()) {
    // Verify shed exists if shedId is provided
    try {
      const shedsCollection = await getShedsCollection();
      const shed = await shedsCollection.findOne({ _id: new ObjectId(newLivestockData.shedId.trim()) });
      if (shed) {
        cleanedData.shedId = newLivestockData.shedId.trim();
        cleanedData.shedName = shed.name;
      } else {
        console.warn(`Shed with ID ${newLivestockData.shedId} not found, but continuing without it`);
        // Don't include shedId if shed doesn't exist
      }
    } catch (error) {
      console.warn('Error validating shed:', error);
      // If shedId is invalid ObjectId format, just skip it
    }
  }
  
  if (newLivestockData.notes && typeof newLivestockData.notes === 'string' && newLivestockData.notes.trim()) {
    cleanedData.notes = newLivestockData.notes.trim();
  }
  
  const newLivestock = cleanedData as Omit<Livestock, 'id'>;
  
  console.log('Cleaned data to insert:', JSON.stringify(newLivestock, null, 2));
  
  try {
    const result = await db.insertOne(newLivestock);
    console.log('Insert result:', { insertedId: result.insertedId?.toString() });
    
    if (!result || !result.insertedId) {
      console.error('No insertedId in result:', result);
      throw new ApiError('Failed to create livestock record - no ID returned', 500);
    }
    
    const createdLivestock: Livestock = {
      ...newLivestock,
      id: result.insertedId.toString(),
    };
    
    console.log('Successfully created livestock:', createdLivestock.id);
    return NextResponse.json(createdLivestock, { status: 201 });
  } catch (error) {
    console.error('Error during insert:', error);
    throw error;
  }
});

