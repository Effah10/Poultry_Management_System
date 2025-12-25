import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getSalesCollection } from '@backend/database/collections';
import { Sale, CreateSaleData, SalesFilters } from '../../../types/sales';

export async function GET(request: Request) {
  try {
    const collection = await getSalesCollection();
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const productType = searchParams.get('productType') || '';
    const paymentStatus = searchParams.get('paymentStatus') || '';
    const dateFrom = searchParams.get('dateFrom') || '';
    const dateTo = searchParams.get('dateTo') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    const query: any = {};

    if (q) {
      query.$or = [
        { customerName: { $regex: q, $options: 'i' } },
        { productType: { $regex: q, $options: 'i' } },
        { notes: { $regex: q, $options: 'i' } }
      ];
    }

    if (productType) query.productType = productType;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (dateFrom) query.date = { ...query.date, $gte: dateFrom };
    if (dateTo) query.date = { ...query.date, $lte: dateTo };

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const total = await collection.countDocuments(query);
    const skip = (page - 1) * pageSize;
    const sales = await collection.find(query).sort(sort).skip(skip).limit(pageSize).toArray();

    const salesWithStringIds = sales.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    })) as Sale[];

    return NextResponse.json({
      data: salesWithStringIds,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    console.error('Error fetching sales records:', error);
    return NextResponse.json({ message: 'Failed to fetch sales records' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const collection = await getSalesCollection();
    const newSaleData: CreateSaleData = await request.json();

    const totalAmount = newSaleData.quantity * newSaleData.unitPrice;

    const newSale = {
      ...newSaleData,
      totalAmount,
      createdAt: new Date().toISOString(),
    };

    const result = await collection.insertOne(newSale);

    const createdSale: Sale = {
      ...newSale,
      id: result.insertedId.toString(),
    };

    return NextResponse.json(createdSale, { status: 201 });
  } catch (error) {
    console.error('Error creating sale record:', error);
    return NextResponse.json({ message: 'Failed to create sale record' }, { status: 500 });
  }
}
