import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getEggProductionCollection, getShedsCollection } from '@backend/database/collections';
import { EggProduction, UpdateEggProductionData, Shed } from '../../../../types/egg-production';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getEggProductionCollection();
    const { id } = await params;
    const productionRecord = await collection.findOne({ _id: new ObjectId(id) });

    if (!productionRecord) {
      return NextResponse.json({ message: 'Egg production record not found' }, { status: 404 });
    }

    const record: EggProduction = {
      ...productionRecord,
      id: productionRecord._id.toString(),
      _id: undefined
    } as EggProduction;

    return NextResponse.json(record);
  } catch (error) {
    console.error('Error fetching egg production record:', error);
    return NextResponse.json({ message: 'Failed to fetch egg production record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getEggProductionCollection();
    const shedsCollection = await getShedsCollection();
    const { id } = await params;
    const updatedProductionData: UpdateEggProductionData = await request.json();

    const existingRecord = await collection.findOne({ _id: new ObjectId(id) });

    if (!existingRecord) {
      return NextResponse.json({ message: 'Egg production record not found' }, { status: 404 });
    }

    const newShedId = updatedProductionData.shedId || existingRecord.shedId;
    const shed = await shedsCollection.findOne({ _id: new ObjectId(newShedId) });

    if (!shed) {
      return NextResponse.json({ message: 'Shed not found' }, { status: 404 });
    }

    // Validate eggs collected >= cracked
    const eggsCollected = updatedProductionData.eggsCollected ?? existingRecord.eggsCollected;
    const crackedRejected = updatedProductionData.crackedRejected ?? existingRecord.crackedRejected;
    
    if (eggsCollected < crackedRejected) {
      return NextResponse.json({ message: 'Cracked/Rejected eggs cannot exceed total eggs collected' }, { status: 400 });
    }

    const { id: _, ...updateFields } = updatedProductionData;

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...updateFields,
          shedName: shed.name,
          updatedAt: new Date().toISOString(),
        }
      },
      { returnDocument: 'after' }
    );

    if (!result || !result.value) {
      return NextResponse.json({ message: 'Failed to update record' }, { status: 500 });
    }

    const updatedProduction: EggProduction = {
      ...result.value,
      id: result.value._id.toString(),
      _id: undefined
    } as EggProduction;

    return NextResponse.json(updatedProduction);
  } catch (error) {
    console.error('Error updating egg production record:', error);
    return NextResponse.json({ message: 'Failed to update egg production record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getEggProductionCollection();
    const { id } = await params;

    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: 'Egg production record not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Egg production record deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting egg production record:', error);
    return NextResponse.json({ message: 'Failed to delete egg production record' }, { status: 500 });
  }
}
