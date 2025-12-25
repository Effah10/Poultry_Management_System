import { NextResponse } from 'next/server';
import { getExpensesCollection } from '@backend/database/collections';
import { Expense, CreateExpenseData } from '../../../types/expenses';

export async function GET(request: Request) {
  try {
    const collection = await getExpensesCollection();
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const category = searchParams.get('category') || '';
    const paymentMethod = searchParams.get('paymentMethod') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    const query: Record<string, unknown> = {};

    if (q) {
      query.$or = [
        { category: { $regex: q, $options: 'i' } },
        { supplierPayee: { $regex: q, $options: 'i' } },
        { notes: { $regex: q, $options: 'i' } }
      ];
    }

    if (category) query.category = category;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    if (dateFrom) query.date = { ...query.date, $gte: dateFrom };
    if (dateTo) query.date = { ...query.date, $lte: dateTo };

    const sort: Record<string, number> = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const total = await collection.countDocuments(query);
    const skip = (page - 1) * pageSize;
    const expenses = await collection.find(query).sort(sort).skip(skip).limit(pageSize).toArray();

    const expensesWithStringIds = expenses.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    })) as Expense[];

    return NextResponse.json({
      data: expensesWithStringIds,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching expenses records:', error);
    return NextResponse.json({ message: 'Failed to fetch expenses records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const collection = await getExpensesCollection();
    const newExpenseData: CreateExpenseData = await request.json();

    if (newExpenseData.amount <= 0) {
      return NextResponse.json({ message: 'Amount must be positive' }, { status: 400 });
    }

    const newExpense = {
      ...newExpenseData,
      createdAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(newExpense);

    const createdExpense: Expense = {
      ...newExpense,
      id: result.insertedId.toString(),
    };

    return NextResponse.json(createdExpense, { status: 201 });
  } catch (error) {
    console.error('Error creating expense record:', error);
    return NextResponse.json({ message: 'Failed to create expense record' }, { status: 500 });
  }
}
