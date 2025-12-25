import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { LivestockAssignment, CreateLivestockAssignmentData } from '../../../types/livestock-assignment';

const DATA_FILE = path.join(process.cwd(), 'data', 'livestock-assignments.json');

function readAssignmentsData(): LivestockAssignment[] {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const jsonData = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(jsonData);
}

function writeAssignmentsData(assignments: LivestockAssignment[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(assignments, null, 2), 'utf-8');
}

// Seed data if file is empty
if (!fs.existsSync(DATA_FILE) || readAssignmentsData().length === 0) {
  const seedAssignments: LivestockAssignment[] = [
    {
      id: 'assignment-1',
      purchaseId: 'purchase-1',
      shedId: 'shed-1',
      shedName: 'Broiler House 1',
      animalId: 'CHK-001',
      batchId: 'BATCH-001',
      assignedDate: new Date().toISOString(),
      notes: 'Initial assignment of broiler chicks',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'assignment-2',
      purchaseId: 'purchase-2',
      shedId: 'shed-2',
      shedName: 'Layer House 1',
      animalId: 'CHK-002',
      batchId: 'BATCH-002',
      assignedDate: new Date().toISOString(),
      notes: 'Layer hens assignment',
      createdAt: new Date().toISOString(),
    },
  ];
  writeAssignmentsData(seedAssignments);
}

export async function GET() {
  try {
    const assignments = readAssignmentsData();
    return NextResponse.json(assignments);
  } catch (error) {
    console.error('Error fetching livestock assignments:', error);
    return NextResponse.json({ message: 'Failed to fetch livestock assignments' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newAssignmentData: CreateLivestockAssignmentData = await request.json();
    const assignments = readAssignmentsData();

    const newAssignment: LivestockAssignment = {
      id: `assignment-${Date.now()}`,
      ...newAssignmentData,
      createdAt: new Date().toISOString(),
    };

    assignments.push(newAssignment);
    writeAssignmentsData(assignments);

    return NextResponse.json(newAssignment, { status: 201 });
  } catch (error) {
    console.error('Error creating livestock assignment:', error);
    return NextResponse.json({ message: 'Failed to create livestock assignment' }, { status: 500 });
  }
}
