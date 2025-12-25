import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Expense } from '../../../../types/expenses';

const DATA_FILE = path.join(process.cwd(), 'data', 'expenses.json');

function readExpensesData(): Expense[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeExpensesData(expenses: Expense[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No expense record IDs provided' }, { status: 400 });
    }

    let expenses = readExpensesData();
    const initialLength = expenses.length;
    
    expenses = expenses.filter(expense => !ids.includes(expense.id));
    
    const deletedCount = initialLength - expenses.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No expense records found to delete' }, { status: 404 });
    }

    writeExpensesData(expenses);

    // Dispatch event to notify other components of expenses data changes
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('expensesDataChanged'));
    }

    return NextResponse.json({ 
      message: `${deletedCount} expense record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting expense records:', error);
    return NextResponse.json({ message: 'Failed to delete expense records' }, { status: 500 });
  }
}
