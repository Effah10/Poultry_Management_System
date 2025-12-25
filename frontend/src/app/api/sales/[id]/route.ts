import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSalesCollection } from '@backend/database/collections';
import { Sale, UpdateSaleData } from '../../../../types/sales';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getSalesCollection();
    const { id } = await params;
    const record = await collection.findOne({ _id: new ObjectId(id) });

    if (!record) {
      return NextResponse.json({ message: 'Sale record not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...record,
      id: record._id.toString(),
      _id: undefined
    } as Sale);
  } catch (error) {
    console.error('Error fetching sale record:', error);
    return NextResponse.json({ message: 'Failed to fetch sale record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getSalesCollection();
    const { id } = await params;
    const updatedData: UpdateSaleData = await request.json();

    const existing = await collection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ message: 'Sale record not found' }, { status: 404 });
    }

    const quantity = updatedData.quantity ?? existing.quantity;
    const unitPrice = updatedData.unitPrice ?? existing.unitPrice;
    const totalAmount = quantity * unitPrice;

    const { id: _, ...updateFields } = updatedData;

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updateFields, totalAmount, updatedAt: new Date().toISOString() } },
      { returnDocument: 'after' }
    );

    if (!result || !result.value) {
      return NextResponse.json({ message: 'Failed to update' }, { status: 500 });
    }

    return NextResponse.json({
      ...result.value,
      id: result.value._id.toString(),
      _id: undefined
    } as Sale);
  } catch (error) {
    console.error('Error updating sale record:', error);
    return NextResponse.json({ message: 'Failed to update sale record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getSalesCollection();
    const { id } = await params;
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: 'Sale record not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Sale record deleted successfully' });
  } catch (error) {
    console.error('Error deleting sale record:', error);
    return NextResponse.json({ message: 'Failed to delete sale record' }, { status: 500 });
  }
}
