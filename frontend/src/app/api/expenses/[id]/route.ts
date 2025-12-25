import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getExpensesCollection } from '@backend/database/collections';
import { Expense, UpdateExpenseData } from '../../../../types/expenses';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getExpensesCollection();
    const { id } = await params;
    const record = await collection.findOne({ _id: new ObjectId(id) });

    if (!record) {
      return NextResponse.json({ message: 'Expense record not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...record,
      id: record._id.toString(),
      _id: undefined
    } as Expense);
  } catch (error) {
    console.error('Error fetching expense record:', error);
    return NextResponse.json({ message: 'Failed to fetch expense record' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getExpensesCollection();
    const { id } = await params;
    const updatedData: UpdateExpenseData = await request.json();

    if (updatedData.amount !== undefined && updatedData.amount <= 0) {
      return NextResponse.json({ message: 'Amount must be positive' }, { status: 400 });
    }

    const { id: _, ...updateFields } = updatedData;

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { ...updateFields, updatedAt: new Date().toISOString() } },
      { returnDocument: 'after' }
    );

    if (!result || !result.value) {
      return NextResponse.json({ message: 'Expense record not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...result.value,
      id: result.value._id.toString(),
      _id: undefined
    } as Expense);
  } catch (error) {
    console.error('Error updating expense record:', error);
    return NextResponse.json({ message: 'Failed to update expense record' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const collection = await getExpensesCollection();
    const { id } = await params;
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ message: 'Expense record not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Expense record deleted successfully' });
  } catch (error) {
    console.error('Error deleting expense record:', error);
    return NextResponse.json({ message: 'Failed to delete expense record' }, { status: 500 });
  }
}
