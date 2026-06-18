require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
  {
    name: "Wireless Headphones",
    description: "Comfortable wireless headphones with clear sound.",
    price: 1499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    category: "Electronics",
    stock: 10,
  },
  {
    name: "Smart Watch",
    description: "Stylish smart watch with fitness tracking features.",
    price: 2499,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
    category: "Electronics",
    stock: 8,
  },
  {
    name: "Running Shoes",
    description: "Lightweight and comfortable running shoes.",
    price: 1999,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    category: "Fashion",
    stock: 12,
  },
  {
    name: "Laptop Backpack",
    description: "Durable backpack with laptop compartment.",
    price: 999,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62",
    category: "Accessories",
    stock: 15,
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log("Sample products added successfully");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await mongoose.connection.close();
  }
}

seedProducts();