import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { EggProduction } from '../../../../types/egg-production';

const DATA_FILE = path.join(process.cwd(), 'data', 'egg-production.json');

function readEggProductionData(): EggProduction[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeEggProductionData(production: EggProduction[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(production, null, 2), 'utf-8');
}

export async function POST(request: Request) {
  try {
    const { ids }: { ids: string[] } = await request.json();
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: 'No egg production record IDs provided' }, { status: 400 });
    }

    let production = readEggProductionData();
    const initialLength = production.length;
    
    production = production.filter(record => !ids.includes(record.id));
    
    const deletedCount = initialLength - production.length;
    
    if (deletedCount === 0) {
      return NextResponse.json({ message: 'No egg production records found to delete' }, { status: 404 });
    }

    writeEggProductionData(production);

    return NextResponse.json({ 
      message: `${deletedCount} egg production record(s) deleted successfully`,
      deletedCount 
    }, { status: 200 });
  } catch (error) {
    console.error('Error bulk deleting egg production records:', error);
    return NextResponse.json({ message: 'Failed to delete egg production records' }, { status: 500 });
  }
}
