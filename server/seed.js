const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Matte Ceramic Pour-Over Carafe',
    description: 'Hand-finished stoneware server with heat-retaining walls and a precision spout for daily slow brewing.',
    price: 1850,
    stock: 18,
    category: 'Kitchen',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Solid Ash Desk Organizer',
    description: 'Modular timber tray crafted to hold pens, notebooks, and small tech accessories cleanly on your desk.',
    price: 2400,
    stock: 12,
    category: 'Workspace',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Heavyweight Cotton Utility Tote',
    description: 'Structured 16oz organic canvas tote with reinforced webbing handles and interior slip pockets.',
    price: 1290,
    stock: 25,
    category: 'Carry',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Brushed Brass Table Lamp',
    description: 'Warm ambient task lamp with a weighted base and linen shade designed for reading corners.',
    price: 4200,
    stock: 9,
    category: 'Lighting',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Linen Everyday Throw Blanket',
    description: 'Breathable stone-washed flax weave with subtle fringe edges for year-round comfort.',
    price: 2950,
    stock: 15,
    category: 'Living',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Pocket Field Notebook Set (Pack of 3)',
    description: 'Thread-bound grid and dot notebooks with lay-flat binding and acid-free cream paper.',
    price: 680,
    stock: 40,
    category: 'Workspace',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=80',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    const adminEmail = 'admin@kova.store';
    const customerEmail = 'customer@kova.store';

    const adminHash = await bcrypt.hash('Admin@123', 10);
    const customerHash = await bcrypt.hash('Customer@123', 10);

    await User.findOneAndUpdate(
      { email: adminEmail },
      {
        name: 'Store Admin',
        email: adminEmail,
        passwordHash: adminHash,
        role: 'admin',
        isVerified: true,
      },
      { upsert: true, new: true }
    );

    await User.findOneAndUpdate(
      { email: customerEmail },
      {
        name: 'Rohan Verma',
        email: customerEmail,
        passwordHash: customerHash,
        role: 'customer',
        isVerified: true,
      },
      { upsert: true, new: true }
    );

    const existingCount = await Product.countDocuments();
    if (existingCount === 0) {
      await Product.insertMany(sampleProducts);
      console.log(`Inserted ${sampleProducts.length} sample products.`);
    } else {
      console.log(`Products collection already has ${existingCount} items; skipping product insert.`);
    }

    console.log('\nSeed complete! Test credentials:');
    console.log('  Admin    -> admin@kova.store / Admin@123');
    console.log('  Customer -> customer@kova.store / Customer@123\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();