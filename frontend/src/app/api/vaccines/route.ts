import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Vaccine, CreateVaccineData, VaccineFilters } from '../../../types/vaccine';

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

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readVaccinesData().length === 0) {
  const seedVaccines: Vaccine[] = [
    {
      id: 'vaccine-1',
      name: 'Newcastle Disease Vaccine',
      type: 'Live',
      quantity: 50,
      expiryDate: '2024-12-31',
      supplier: 'VetPharm Ltd',
      batchNumber: 'ND-2024-001',
      notes: 'For broiler chickens',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'vaccine-2',
      name: 'Infectious Bronchitis Vaccine',
      type: 'Inactivated',
      quantity: 5,
      expiryDate: '2024-06-15',
      supplier: 'AgriVet Solutions',
      batchNumber: 'IB-2024-002',
      notes: 'Low stock - reorder needed',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'vaccine-3',
      name: 'Avian Influenza Vaccine',
      type: 'Recombinant',
      quantity: 25,
      expiryDate: '2025-03-20',
      supplier: 'Poultry Health Co',
      batchNumber: 'AI-2024-003',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'vaccine-4',
      name: 'Marek\'s Disease Vaccine',
      type: 'Live',
      quantity: 100,
      expiryDate: '2024-08-10',
      supplier: 'VetPharm Ltd',
      batchNumber: 'MD-2024-004',
      notes: 'For day-old chicks',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'vaccine-5',
      name: 'Fowl Pox Vaccine',
      type: 'Live',
      quantity: 15,
      expiryDate: '2024-11-30',
      supplier: 'AgriVet Solutions',
      batchNumber: 'FP-2024-005',
      createdAt: new Date().toISOString(),
    },
  ];
  writeVaccinesData(seedVaccines);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const q = searchParams.get('q') || '';
    const type = searchParams.get('type') || '';
    const supplier = searchParams.get('supplier') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    let vaccines = readVaccinesData();

    // Filter
    if (q) {
      vaccines = vaccines.filter(vaccine => 
        vaccine.name.toLowerCase().includes(q.toLowerCase()) ||
        vaccine.supplier.toLowerCase().includes(q.toLowerCase()) ||
        vaccine.batchNumber?.toLowerCase().includes(q.toLowerCase())
      );
    }

    if (type) {
      vaccines = vaccines.filter(vaccine => vaccine.type === type);
    }

    if (supplier) {
      vaccines = vaccines.filter(vaccine => vaccine.supplier === supplier);
    }

    // Sort
    vaccines.sort((a, b) => {
      let aValue: any = a[sortBy as keyof Vaccine];
      let bValue: any = b[sortBy as keyof Vaccine];

      if (sortBy === 'expiryDate' || sortBy === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Paginate
    const total = vaccines.length;
    const totalPages = Math.ceil(total / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedVaccines = vaccines.slice(startIndex, endIndex);

    return NextResponse.json({
      data: paginatedVaccines,
      total,
      page,
      pageSize,
      totalPages,
    });
  } catch (error) {
    console.error('Error fetching vaccines:', error);
    return NextResponse.json({ message: 'Failed to fetch vaccines' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newVaccineData: CreateVaccineData = await request.json();
    const vaccines = readVaccinesData();

    const newVaccine: Vaccine = {
      id: `vaccine-${Date.now()}`,
      ...newVaccineData,
      createdAt: new Date().toISOString(),
    };

    vaccines.push(newVaccine);
    writeVaccinesData(vaccines);

    return NextResponse.json(newVaccine, { status: 201 });
  } catch (error) {
    console.error('Error creating vaccine:', error);
    return NextResponse.json({ message: 'Failed to create vaccine' }, { status: 500 });
  }
}
