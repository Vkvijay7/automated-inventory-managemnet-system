const mongoose = require('mongoose');
const QRCode = require('qrcode');
const Product = require('./models/Product');
require('dotenv').config();

const products = [
  { name: 'India Gate Basmati Rice (5kg)', category: 'Groceries', price: 599, quantity: 120 },
  { name: 'Aashirvaad Atta (10kg)', category: 'Groceries', price: 429, quantity: 100 },
  { name: 'Tata Salt (1kg)', category: 'Groceries', price: 22, quantity: 300 },
  { name: 'Tata Toor Dal (1kg)', category: 'Groceries', price: 135, quantity: 150 },
  
  { name: 'Lays Classic Salted Chips (52g)', category: 'Snacks', price: 20, quantity: 200 },
  { name: 'Parle-G Biscuits (250g)', category: 'Snacks', price: 15, quantity: 250 },
  { name: 'Haldiram’s Bhujia (200g)', category: 'Snacks', price: 60, quantity: 180 },
  { name: 'Dairy Milk Silk (60g)', category: 'Snacks', price: 75, quantity: 100 },

  { name: 'Amul Taaza Milk (1L)', category: 'Dairy', price: 54, quantity: 180 },
  { name: 'Amul Butter (500g)', category: 'Dairy', price: 265, quantity: 80 },
  { name: 'Britannia Cheese Slices (10 pcs)', category: 'Dairy', price: 95, quantity: 120 },
  { name: 'Nestle Yogurt (Strawberry)', category: 'Dairy', price: 35, quantity: 140 },

  { name: 'Coca Cola (1.25L)', category: 'Beverages', price: 50, quantity: 90 },
  { name: 'Tropicana Orange Juice (1L)', category: 'Beverages', price: 110, quantity: 70 },
  { name: 'Tata Tea Gold (500g)', category: 'Beverages', price: 240, quantity: 100 },
  { name: 'Nescafé Classic Coffee (100g)', category: 'Beverages', price: 290, quantity: 65 },

  { name: 'McCain French Fries (750g)', category: 'Frozen Foods', price: 150, quantity: 60 },
  { name: 'Godrej Chicken Nuggets (500g)', category: 'Frozen Foods', price: 200, quantity: 50 },
  { name: 'Amul Kool Ice Cream (Vanilla, 1L)', category: 'Frozen Foods', price: 135, quantity: 70 },

  { name: 'Dove Soap (100g)', category: 'Personal Care', price: 45, quantity: 180 },
  { name: 'Colgate Toothpaste (150g)', category: 'Personal Care', price: 95, quantity: 200 },
  { name: 'Clinic Plus Shampoo (340ml)', category: 'Personal Care', price: 120, quantity: 90 },
];

const seedInventory = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');

    await Product.deleteMany();

    for (const item of products) {
      const newProduct = new Product(item);
      await newProduct.save();

      const qr = await QRCode.toDataURL(newProduct._id.toString());
      newProduct.qrCodeUrl = qr;
      await newProduct.save();

      console.log(`✅ Seeded: ${newProduct.name}`);
    }

    console.log('🎉 Supermarket inventory seeded!');
    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  }
};

seedInventory();
