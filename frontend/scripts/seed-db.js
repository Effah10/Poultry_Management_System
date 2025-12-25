const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'PoultryManagementSystem';

async function seedDatabase() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(dbName);
    const shedsCollection = db.collection('sheds');
    const livestockCollection = db.collection('livestock');

    // Check if data exists
    const existingSheds = await shedsCollection.countDocuments();
    const existingLivestock = await livestockCollection.countDocuments();

    if (existingSheds > 0 || existingLivestock > 0) {
      console.log('⚠️  Database already contains data.');
      console.log(`   Sheds: ${existingSheds}, Livestock: ${existingLivestock}`);
      console.log('   Use DELETE /api/seed to clear first, or delete collections manually.');
      return;
    }

    // Seed sheds
    const seedSheds = [
      {
        name: 'Shed A',
        capacity: 100,
        location: 'North Block',
        description: 'Primary layer shed with automated feeding system',
        assignedLivestockCount: 85,
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-15T10:30:00Z'
      },
      {
        name: 'Shed B',
        capacity: 150,
        location: 'South Block',
        description: 'Broiler shed with climate control',
        assignedLivestockCount: 120,
        createdAt: '2024-01-20T14:15:00Z',
        updatedAt: '2024-01-20T14:15:00Z'
      },
      {
        name: 'Shed C',
        capacity: 80,
        location: 'East Block',
        description: 'Quarantine and treatment shed',
        assignedLivestockCount: 25,
        createdAt: '2024-02-01T09:45:00Z',
        updatedAt: '2024-02-01T09:45:00Z'
      },
      {
        name: 'Shed D',
        capacity: 200,
        location: 'West Block',
        description: 'Large capacity broiler production shed',
        assignedLivestockCount: 180,
        createdAt: '2024-02-10T16:20:00Z',
        updatedAt: '2024-02-10T16:20:00Z'
      },
      {
        name: 'Shed E',
        capacity: 60,
        location: 'Central Block',
        description: 'Breeding and incubation shed',
        assignedLivestockCount: 45,
        createdAt: '2024-02-15T11:30:00Z',
        updatedAt: '2024-02-15T11:30:00Z'
      }
    ];

    const shedsResult = await shedsCollection.insertMany(seedSheds);
    console.log(`✅ Inserted ${shedsResult.insertedCount} sheds`);

    const shedIds = Object.values(shedsResult.insertedIds);

    // Seed livestock
    const seedLivestock = [
      {
        tag: 'CHK-001',
        breed: 'Rhode Island Red',
        ageWeeks: 12,
        count: 25,
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        healthStatus: 'Healthy',
        arrivalDate: '2024-01-15',
        notes: 'First batch of layers',
        createdAt: '2024-01-15T10:00:00Z',
      },
      {
        tag: 'CHK-002',
        breed: 'Leghorn',
        ageWeeks: 8,
        count: 30,
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        healthStatus: 'Healthy',
        arrivalDate: '2024-02-01',
        notes: 'High production layers',
        createdAt: '2024-02-01T10:00:00Z',
      },
      {
        tag: 'CHK-003',
        breed: 'Sussex',
        ageWeeks: 16,
        count: 20,
        shedId: shedIds[1].toString(),
        shedName: 'Shed B',
        healthStatus: 'Sick',
        arrivalDate: '2024-01-20',
        notes: 'Some showing signs of illness',
        createdAt: '2024-01-20T10:00:00Z',
      },
      {
        tag: 'CHK-004',
        breed: 'Orpington',
        ageWeeks: 6,
        count: 15,
        shedId: shedIds[1].toString(),
        shedName: 'Shed B',
        healthStatus: 'Quarantined',
        arrivalDate: '2024-02-10',
        notes: 'Under observation',
        createdAt: '2024-02-10T10:00:00Z',
      },
      {
        tag: 'CHK-005',
        breed: 'Rhode Island Red',
        ageWeeks: 20,
        count: 40,
        shedId: shedIds[2].toString(),
        shedName: 'Shed C',
        healthStatus: 'Healthy',
        arrivalDate: '2023-12-15',
        notes: 'Mature laying hens',
        createdAt: '2023-12-15T10:00:00Z',
      },
      {
        tag: 'CHK-006',
        breed: 'Leghorn',
        ageWeeks: 4,
        count: 35,
        shedId: shedIds[2].toString(),
        shedName: 'Shed C',
        healthStatus: 'Healthy',
        arrivalDate: '2024-02-15',
        notes: 'Young pullets',
        createdAt: '2024-02-15T10:00:00Z',
      },
    ];

    const livestockResult = await livestockCollection.insertMany(seedLivestock);
    console.log(`✅ Inserted ${livestockResult.insertedCount} livestock records`);

    console.log('\n🎉 Database seeded successfully!');
    console.log(`   Database: ${dbName}`);
    console.log(`   Collections: sheds (${shedsResult.insertedCount}), livestock (${livestockResult.insertedCount})`);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedDatabase();

