import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Shed } from '@/types/shed';

const DATA_FILE = path.join(process.cwd(), 'data', 'sheds.json');

async function readSheds(): Promise<Shed[]> {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

async function writeSheds(sheds: Shed[]): Promise<void> {
  await fs.writeFile(DATA_FILE, JSON.stringify(sheds, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const { ids } = await request.json();
    
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Invalid IDs provided' },
        { status: 400 }
      );
    }

    const sheds = await readSheds();
    const filteredSheds = sheds.filter(shed => !ids.includes(shed.id));
    const deletedCount = sheds.length - filteredSheds.length;

    await writeSheds(filteredSheds);

    return NextResponse.json({
      message: `Successfully deleted ${deletedCount} shed record(s)`,
      deletedCount
    });
  } catch (error) {
    console.error('Error bulk deleting sheds:', error);
    return NextResponse.json(
      { error: 'Failed to delete sheds' },
      { status: 500 }
    );
  }
}
