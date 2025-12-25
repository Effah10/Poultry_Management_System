import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMortalityCollection, getShedsCollection } from '@backend/database/collections';
import { MortalityRecord, UpdateMortalityData } from '../../../../types/mortality';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getMortalityCollection();
    const { id } = await params;
    const record = await collection.findOne({ _id: new ObjectId(id) });

    if (!record) {
      return NextResponse.json({ message: 'Mortality record not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...record,
      id: record._id.toString(),
      _id: undefined
    } as MortalityRecord);
  } catch (error) {
    console.error('Error fetching mortality record:', error);
    return NextResponse.json({ message: 'Failed to fetch mortality record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getMortalityCollection();
    const shedsCollection = await getShedsCollection();
    const { id } = await params;
    const updatedData: UpdateMortalityData = await request.json();

    const existing = await collection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ message: 'Mortality record not found' }, { status: 404 });
    }

    const newShedId = updatedData.shedId || existing.shedId;
    const shed = await shedsCollection.findOne({ _id: new ObjectId(newShedId) });
    if (!shed) {
      return NextResponse.json({ message: 'Shed not found' }, { status: 404 });
    }

    const { id: _, ...updateFields } = updatedData;

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updateFields, shedName: shed.name, updatedAt: new Date().toISOString() } },
      { returnDocument: 'after' }
    );

    if (!result || !result.value) {
      return NextResponse.json({ message: 'Failed to update' }, { status: 500 });
    }

    return NextResponse.json({
      ...result.value,
      id: result.value._id.toString(),
      _id: undefined
    } as MortalityRecord);
  } catch (error) {
    console.error('Error updating mortality record:', error);
    return NextResponse.json({ message: 'Failed to update mortality record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getMortalityCollection();
    const { id } = await params;
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: 'Mortality record not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Mortality record deleted successfully' });
  } catch (error) {
    console.error('Error deleting mortality record:', error);
    return NextResponse.json({ message: 'Failed to delete mortality record' }, { status: 500 });
  }
}
