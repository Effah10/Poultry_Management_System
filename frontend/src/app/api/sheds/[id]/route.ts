import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getShedsCollection } from '@backend/database/collections';
import { Shed, CreateShedData } from '@/types/shed';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const collection = await getShedsCollection();
    const { id } = await params;
    const data: CreateShedData = await request.json();

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...data,
          updatedAt: new Date().toISOString()
        }
      },
      { returnDocument: 'after' }
    );

    if (!result || !result.value) {
      return NextResponse.json(
        { error: 'Shed not found' },
        { status: 404 }
      );
    }

    const updatedShed: Shed = {
      ...result.value,
      id: result.value._id.toString(),
      _id: undefined
    } as Shed;

    return NextResponse.json(updatedShed);
  } catch (error) {
    console.error('Error updating shed:', error);
    return NextResponse.json(
      { error: 'Failed to update shed' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const collection = await getShedsCollection();
    const { id } = await params;

    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Shed not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Shed deleted successfully' });
  } catch (error) {
    console.error('Error deleting shed:', error);
    return NextResponse.json(
      { error: 'Failed to delete shed' },
      { status: 500 }
    );
  }
}
