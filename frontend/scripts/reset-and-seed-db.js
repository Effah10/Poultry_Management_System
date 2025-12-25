require('dotenv').config({ path: './.env.local' });
const { MongoClient, ObjectId } = require('mongodb');
let bcrypt;
try {
  bcrypt = require('bcrypt');
} catch (e) {
  console.warn('bcrypt not available, skipping user creation');
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'PoultryManagementSystem';

if (!uri) {
  console.error('Please define the MONGODB_URI environment variable inside .env.local');
  process.exit(1);
}

if (!dbName) {
  console.error('Please define the MONGODB_DB environment variable inside .env.local');
  process.exit(1);
}

async function resetAndSeedDatabase() {
  let client;
  try {
    client = new MongoClient(uri);
    await client.connect();
    const db = client.db(dbName);
    console.log('✅ Connected to MongoDB');

    const shedsCollection = db.collection('sheds');
    const livestockCollection = db.collection('livestock');
    const eggProductionCollection = db.collection('egg_production');
    const mortalityCollection = db.collection('mortality');
    const expensesCollection = db.collection('expenses');
    const salesCollection = db.collection('sales');
    const usersCollection = db.collection('Users');

    // Clear ALL existing data
    console.log('\n🗑️  Clearing existing data...');
    await shedsCollection.deleteMany({});
    await livestockCollection.deleteMany({});
    await eggProductionCollection.deleteMany({});
    await mortalityCollection.deleteMany({});
    await expensesCollection.deleteMany({});
    await salesCollection.deleteMany({});
    // Keep users, but we'll ensure admin exists
    console.log('✅ All data cleared (users preserved)');

    // Seed sheds
    console.log('\n📦 Seeding sheds...');
    const seedSheds = [
      {
        name: 'Shed A',
        capacity: 100,
        location: 'North Block',
        description: 'Primary layer shed with automated feeding system',
        assignedLivestockCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        name: 'Shed B',
        capacity: 150,
        location: 'South Block',
        description: 'Broiler shed with climate control',
        assignedLivestockCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        name: 'Shed C',
        capacity: 80,
        location: 'East Block',
        description: 'Quarantine and treatment shed',
        assignedLivestockCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        name: 'Shed D',
        capacity: 200,
        location: 'West Block',
        description: 'Large capacity broiler production shed',
        assignedLivestockCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        name: 'Shed E',
        capacity: 60,
        location: 'Central Block',
        description: 'Breeding and incubation shed',
        assignedLivestockCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    const shedsResult = await shedsCollection.insertMany(seedSheds);
    const shedIds = Object.values(shedsResult.insertedIds);
    console.log(`✅ Inserted ${shedsResult.insertedCount} sheds`);

    // Seed livestock data
    console.log('\n🐔 Seeding livestock...');
    const seedLivestock = [
      {
        tag: 'CHK-001',
        breed: 'Rhode Island Red',
        ageWeeks: 12,
        count: 25,
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        healthStatus: 'Healthy',
        arrivalDate: new Date(Date.now() - 84 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 12 weeks ago
        notes: 'First batch of layers',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-002',
        breed: 'Leghorn',
        ageWeeks: 8,
        count: 30,
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        healthStatus: 'Healthy',
        arrivalDate: new Date(Date.now() - 56 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 8 weeks ago
        notes: 'High production layers',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-003',
        breed: 'Sussex',
        ageWeeks: 16,
        count: 20,
        shedId: shedIds[1].toString(),
        shedName: 'Shed B',
        healthStatus: 'Sick',
        arrivalDate: new Date(Date.now() - 112 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 16 weeks ago
        notes: 'Some showing signs of illness',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-004',
        breed: 'Orpington',
        ageWeeks: 6,
        count: 15,
        shedId: shedIds[1].toString(),
        shedName: 'Shed B',
        healthStatus: 'Quarantined',
        arrivalDate: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 6 weeks ago
        notes: 'Under observation',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-005',
        breed: 'Rhode Island Red',
        ageWeeks: 20,
        count: 40,
        shedId: shedIds[2].toString(),
        shedName: 'Shed C',
        healthStatus: 'Healthy',
        arrivalDate: new Date(Date.now() - 140 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 20 weeks ago
        notes: 'Mature laying hens',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-006',
        breed: 'Leghorn',
        ageWeeks: 4,
        count: 35,
        shedId: shedIds[2].toString(),
        shedName: 'Shed C',
        healthStatus: 'Healthy',
        arrivalDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 4 weeks ago
        notes: 'Young pullets',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-007',
        breed: 'Plymouth Rock',
        ageWeeks: 10,
        count: 50,
        shedId: shedIds[3].toString(),
        shedName: 'Shed D',
        healthStatus: 'Healthy',
        arrivalDate: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 weeks ago
        notes: 'Broiler production batch',
        createdAt: new Date().toISOString(),
      },
      {
        tag: 'CHK-008',
        breed: 'Wyandotte',
        ageWeeks: 14,
        count: 28,
        shedId: shedIds[4].toString(),
        shedName: 'Shed E',
        healthStatus: 'Healthy',
        arrivalDate: new Date(Date.now() - 98 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 weeks ago
        notes: 'Breeding stock',
        createdAt: new Date().toISOString(),
      },
    ];
    const livestockResult = await livestockCollection.insertMany(seedLivestock);
    console.log(`✅ Inserted ${livestockResult.insertedCount} livestock records`);

    // Update shed assigned livestock counts
    for (let i = 0; i < shedIds.length; i++) {
      const count = seedLivestock.filter(l => l.shedId === shedIds[i].toString()).reduce((sum, l) => sum + l.count, 0);
      await shedsCollection.updateOne(
        { _id: shedIds[i] },
        { $set: { assignedLivestockCount: count, updatedAt: new Date().toISOString() } }
      );
    }

    // Seed egg production data
    console.log('\n🥚 Seeding egg production...');
    const seedEggProduction = [
      {
        date: new Date().toISOString().split('T')[0],
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        eggsCollected: 85,
        crackedRejected: 3,
        collectedBy: 'John Doe',
        notes: 'Morning collection - good quality',
        createdAt: new Date().toISOString(),
      },
      {
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Yesterday
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        eggsCollected: 78,
        crackedRejected: 2,
        collectedBy: 'John Doe',
        notes: 'Regular collection',
        createdAt: new Date().toISOString(),
      },
      {
        date: new Date().toISOString().split('T')[0],
        shedId: shedIds[1].toString(),
        shedName: 'Shed B',
        eggsCollected: 120,
        crackedRejected: 5,
        collectedBy: 'Jane Smith',
        notes: 'Evening collection',
        createdAt: new Date().toISOString(),
      },
    ];
    await eggProductionCollection.insertMany(seedEggProduction);
    console.log(`✅ Inserted ${seedEggProduction.length} egg production records`);

    // Seed mortality data
    console.log('\n💀 Seeding mortality records...');
    const seedMortality = [
      {
        animalId: 'CH-001',
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        dateOfDeath: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
        causeOfDeath: 'Disease',
        notes: 'Newcastle disease outbreak',
        createdAt: new Date().toISOString(),
      },
      {
        animalId: 'CH-002',
        shedId: shedIds[0].toString(),
        shedName: 'Shed A',
        dateOfDeath: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days ago
        causeOfDeath: 'Accident',
        notes: 'Equipment accident during feeding',
        createdAt: new Date().toISOString(),
      },
    ];
    await mortalityCollection.insertMany(seedMortality);
    console.log(`✅ Inserted ${seedMortality.length} mortality records`);

    // Seed expenses data
    console.log('\n💰 Seeding expenses...');
    const seedExpenses = [
      {
        date: new Date().toISOString().split('T')[0],
        category: 'Feed',
        amount: 500,
        paymentMethod: 'Bank Transfer',
        supplierPayee: 'AgriFeed Supplies Ltd',
        notes: 'Layer feed for 1000 birds',
        createdAt: new Date().toISOString(),
      },
      {
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
        category: 'Vaccines',
        amount: 150,
        paymentMethod: 'Cash',
        supplierPayee: 'Vet Clinic Accra',
        notes: 'Newcastle disease vaccine',
        createdAt: new Date().toISOString(),
      },
    ];
    await expensesCollection.insertMany(seedExpenses);
    console.log(`✅ Inserted ${seedExpenses.length} expenses records`);

    // Seed sales data
    console.log('\n💵 Seeding sales...');
    const seedSales = [
      {
        date: new Date().toISOString().split('T')[0],
        productType: 'Eggs',
        quantity: 100,
        unitPrice: 0.5,
        totalAmount: 50,
        customerName: 'John Smith',
        paymentStatus: 'Paid',
        notes: 'Fresh eggs from Shed A',
        createdAt: new Date().toISOString(),
      },
      {
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Yesterday
        productType: 'Livestock',
        quantity: 10,
        unitPrice: 25,
        totalAmount: 250,
        customerName: 'Mary Johnson',
        paymentStatus: 'Pending',
        notes: 'Broiler chickens for meat production',
        createdAt: new Date().toISOString(),
      },
    ];
    await salesCollection.insertMany(seedSales);
    console.log(`✅ Inserted ${seedSales.length} sales records`);

    // Ensure admin user exists (if bcrypt is available)
    if (bcrypt) {
      console.log('\n👤 Ensuring admin user exists...');
      const adminEmail = 'admin@poultry.com';
      const adminPassword = 'Admin@123';
      
      const existingAdmin = await usersCollection.findOne({ email: adminEmail });
      if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await usersCollection.insertOne({
          name: 'Super Admin',
          email: adminEmail,
          hashedPassword: hashedPassword,
          role: 'super_admin',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        console.log('✅ Admin user created');
      } else {
        console.log('✅ Admin user already exists');
      }
    } else {
      console.log('\n⚠️  Skipping admin user creation (bcrypt not available)');
    }

    console.log('\n🎉 Database reset and seeded successfully!');
    console.log(`   Database: ${dbName}`);
    const collections = await db.listCollections().toArray();
    for (const collection of collections) {
      const count = await db.collection(collection.name).countDocuments();
      console.log(`   ${collection.name}: ${count} documents`);
    }

  } catch (error) {
    console.error('❌ Error resetting and seeding database:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
    }
  }
}

resetAndSeedDatabase();

