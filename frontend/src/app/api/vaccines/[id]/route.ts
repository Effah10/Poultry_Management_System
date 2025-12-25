import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Vaccine, UpdateVaccineData } from '../../../../types/vaccine';

const DATA_FILE = path.join(process.cwd(), 'data', 'vaccines.json');

function readVaccinesData(): Vaccine[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeVaccinesData(vaccines: Vaccine[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(vaccines, null, 2), 'utf-8');
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const vaccines = readVaccinesData();
    const vaccine = vaccines.find(v => v.id === id);

    if (!vaccine) {
      return NextResponse.json({ message: 'Vaccine not found' }, { status: 404 });
    }

    return NextResponse.json(vaccine);
  } catch (error) {
    console.error('Error fetching vaccine:', error);
    return NextResponse.json({ message: 'Failed to fetch vaccine' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const updatedVaccineData: UpdateVaccineData = await request.json();
    let vaccines = readVaccinesData();

    const vaccineIndex = vaccines.findIndex(v => v.id === id);

    if (vaccineIndex === -1) {
      return NextResponse.json({ message: 'Vaccine not found' }, { status: 404 });
    }

    const updatedVaccine: Vaccine = {
      ...vaccines[vaccineIndex],
      ...updatedVaccineData,
      updatedAt: new Date().toISOString(),
    };

    vaccines[vaccineIndex] = updatedVaccine;
    writeVaccinesData(vaccines);

    return NextResponse.json(updatedVaccine);
  } catch (error) {
    console.error('Error updating vaccine:', error);
    return NextResponse.json({ message: 'Failed to update vaccine' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let vaccines = readVaccinesData();

    const initialLength = vaccines.length;
    vaccines = vaccines.filter(v => v.id !== id);

    if (vaccines.length === initialLength) {
      return NextResponse.json({ message: 'Vaccine not found' }, { status: 404 });
    }

    writeVaccinesData(vaccines);

    return NextResponse.json({ message: 'Vaccine deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting vaccine:', error);
    return NextResponse.json({ message: 'Failed to delete vaccine' }, { status: 500 });
  }
}
