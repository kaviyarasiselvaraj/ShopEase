
const products = [
  // FASHION
  {
    id: 1, name: "Classic White T-Shirt", category: "Fashion",
    subCategory: "Men", price: 699, oldPrice: 999, rating: 4.8,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
    description: "Comfortable premium cotton everyday T-shirt.",
    colors: ["White", "Black", "Blue"], sizes: ["S", "M", "L", "XL"],
    stock: 35, tag: "Bestseller"
  },
  {
    id: 2, name: "Premium Denim Jacket", category: "Fashion",
    subCategory: "Men", price: 1899, oldPrice: 2499, rating: 4.7,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700",
    description: "A stylish denim jacket for everyday outfits.",
    colors: ["Blue", "Black"], sizes: ["M", "L", "XL"],
    stock: 20, tag: "Trending"
  },
  {
    id: 3, name: "Elegant Summer Dress", category: "Fashion",
    subCategory: "Women", price: 1299, oldPrice: 1799, rating: 4.9,
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=700",
    description: "Beautiful lightweight summer dress.",
    colors: ["Pink", "Black", "Cream"], sizes: ["S", "M", "L"],
    stock: 18, tag: "New"
  },
  {
    id: 4, name: "Casual Cotton Shirt", category: "Fashion",
    subCategory: "Men", price: 899, oldPrice: 1199, rating: 4.6,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700",
    description: "Soft cotton shirt for casual and formal occasions.",
    colors: ["Blue", "White"], sizes: ["S", "M", "L", "XL"],
    stock: 24
  },
  {
    id: 5, name: "Classic Hoodie", category: "Fashion",
    subCategory: "Men", price: 1499, oldPrice: 1999, rating: 4.8,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=700",
    description: "Warm and comfortable everyday hoodie.",
    colors: ["Grey", "Black"], sizes: ["M", "L", "XL"],
    stock: 15
  },
  {
    id: 6, name: "Women's Casual Outfit", category: "Fashion",
    subCategory: "Women", price: 1599, oldPrice: 2199, rating: 4.7,
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
    description: "A versatile casual outfit for everyday wear.",
    colors: ["Beige", "Black"], sizes: ["S", "M", "L"],
    stock: 12
  },

  // ELECTRONICS
  {
    id: 7, name: "Wireless Bluetooth Headphones", category: "Electronics",
    subCategory: "Audio", price: 2499, oldPrice: 3499, rating: 4.8,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700",
    description: "Wireless headphones with comfortable ear cushions.",
    colors: ["Black", "White"], sizes: [],
    stock: 40, tag: "Popular"
  },
  {
    id: 8, name: "Smart Watch Series X", category: "Electronics",
    subCategory: "Wearables", price: 3299, oldPrice: 4499, rating: 4.6,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700",
    description: "Smart watch with fitness and notification features.",
    colors: ["Black", "Silver"], sizes: [],
    stock: 25
  },
  {
    id: 9, name: "Premium Smartphone", category: "Electronics",
    subCategory: "Mobiles", price: 24999, oldPrice: 28999, rating: 4.9,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",
    description: "Modern smartphone with a premium design.",
    colors: ["Black", "Blue"], sizes: ["128 GB", "256 GB"],
    stock: 16, tag: "Featured"
  },
  {
    id: 10, name: "Portable Bluetooth Speaker", category: "Electronics",
    subCategory: "Audio", price: 1799, oldPrice: 2499, rating: 4.5,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700",
    description: "Portable speaker for music at home and outdoors.",
    colors: ["Black", "Blue"], sizes: [],
    stock: 30
  },
  {
    id: 11, name: "Modern Laptop", category: "Electronics",
    subCategory: "Computers", price: 54999, oldPrice: 62999, rating: 4.8,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700",
    description: "Modern laptop for productivity and entertainment.",
    colors: ["Silver", "Grey"], sizes: ["512 GB", "1 TB"],
    stock: 10
  },
  {
    id: 12, name: "Wireless Gaming Mouse", category: "Electronics",
    subCategory: "Accessories", price: 1299, oldPrice: 1799, rating: 4.6,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=700",
    description: "Responsive wireless mouse for gaming and work.",
    colors: ["Black", "White"], sizes: [],
    stock: 22
  },

  // HOME AND LIVING
  {
    id: 13, name: "Minimal Ceramic Vase", category: "Home",
    subCategory: "Decor", price: 799, oldPrice: 1099, rating: 4.7,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700",
    description: "Elegant ceramic vase for modern interiors.",
    colors: ["White", "Beige"], sizes: [],
    stock: 20
  },
  {
    id: 14, name: "Modern Table Lamp", category: "Home",
    subCategory: "Lighting", price: 1299, oldPrice: 1699, rating: 4.6,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700",
    description: "Stylish lighting for your bedroom or living room.",
    colors: ["White", "Black"], sizes: [],
    stock: 14
  },
  {
    id: 15, name: "Cozy Cushion Set", category: "Home",
    subCategory: "Furnishing", price: 999, oldPrice: 1399, rating: 4.8,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=700",
    description: "Soft decorative cushions for your sofa.",
    colors: ["Cream", "Brown"], sizes: [],
    stock: 28
  },
  {
    id: 16, name: "Modern Lounge Chair", category: "Home",
    subCategory: "Furniture", price: 8999, oldPrice: 10999, rating: 4.9,
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700",
    description: "Comfortable modern lounge chair.",
    colors: ["Brown", "Grey"], sizes: [],
    stock: 5
  },
  {
    id: 17, name: "Ceramic Dinner Set", category: "Home",
    subCategory: "Kitchen", price: 2199, oldPrice: 2899, rating: 4.7,
    image: "https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=700",
    description: "Elegant dinnerware for everyday dining.",
    colors: ["White", "Cream"], sizes: [],
    stock: 17
  },

  // BEAUTY
  {
    id: 18, name: "Daily Skincare Essentials", category: "Beauty",
    subCategory: "Skincare", price: 1199, oldPrice: 1599, rating: 4.8,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700",
    description: "A collection of daily skincare essentials.",
    colors: [], sizes: [],
    stock: 30, tag: "Bestseller"
  },
  {
    id: 19, name: "Luxury Perfume", category: "Beauty",
    subCategory: "Fragrance", price: 2199, oldPrice: 2799, rating: 4.7,
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=700",
    description: "An elegant fragrance for special occasions.",
    colors: [], sizes: ["50 ml", "100 ml"],
    stock: 18
  },
  {
    id: 20, name: "Makeup Collection", category: "Beauty",
    subCategory: "Makeup", price: 1499, oldPrice: 1999, rating: 4.6,
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700",
    description: "Beauty essentials for your everyday makeup routine.",
    colors: [], sizes: [],
    stock: 25
  },
  {
    id: 21, name: "Hair Care Collection", category: "Beauty",
    subCategory: "Haircare", price: 899, oldPrice: 1199, rating: 4.5,
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=700",
    description: "Hair care essentials for your daily routine.",
    colors: [], sizes: [],
    stock: 21
  },

  // FOOTWEAR
  {
    id: 22, name: "Urban Running Sneakers", category: "Footwear",
    subCategory: "Sports Shoes", price: 2799, oldPrice: 3599, rating: 4.9,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    description: "Lightweight sneakers for running and everyday use.",
    colors: ["Red", "Black"], sizes: ["6", "7", "8", "9", "10"],
    stock: 24, tag: "Trending"
  },
  {
    id: 23, name: "Classic Leather Shoes", category: "Footwear",
    subCategory: "Formal Shoes", price: 3199, oldPrice: 3999, rating: 4.7,
    image: "https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=700",
    description: "Classic shoes for formal occasions.",
    colors: ["Black", "Brown"], sizes: ["7", "8", "9", "10"],
    stock: 15
  },
  {
    id: 24, name: "Everyday Casual Sneakers", category: "Footwear",
    subCategory: "Casual Shoes", price: 1999, oldPrice: 2599, rating: 4.6,
    image: "https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=700",
    description: "Versatile casual sneakers for daily comfort.",
    colors: ["White", "Grey"], sizes: ["6", "7", "8", "9"],
    stock: 20
  },

  // ACCESSORIES
  {
    id: 25, name: "Classic Leather Watch", category: "Accessories",
    subCategory: "Watches", price: 1899, oldPrice: 2499, rating: 4.8,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700",
    description: "Classic wristwatch with a timeless design.",
    colors: ["Brown", "Black"], sizes: [],
    stock: 18
  },
  {
    id: 26, name: "Everyday Shoulder Bag", category: "Accessories",
    subCategory: "Bags", price: 1599, oldPrice: 2199, rating: 4.7,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700",
    description: "Practical and stylish shoulder bag.",
    colors: ["Black", "Brown"], sizes: [],
    stock: 20
  },
  {
    id: 27, name: "Classic Sunglasses", category: "Accessories",
    subCategory: "Eyewear", price: 999, oldPrice: 1499, rating: 4.5,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700",
    description: "Classic sunglasses for everyday style.",
    colors: ["Black", "Brown"], sizes: [],
    stock: 32
  },
  {
    id: 28, name: "Minimal Gold Necklace", category: "Accessories",
    subCategory: "Jewellery", price: 1299, oldPrice: 1699, rating: 4.8,
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=700",
    description: "Minimal jewellery to complement your outfit.",
    colors: ["Gold", "Silver"], sizes: [],
    stock: 12
  },

  // SPORTS AND FITNESS
  {
    id: 29, name: "Fitness Training Dumbbells", category: "Sports",
    subCategory: "Gym Equipment", price: 1299, oldPrice: 1699, rating: 4.7,
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=700",
    description: "Training dumbbells for home workouts.",
    colors: ["Black"], sizes: ["2 kg", "5 kg"],
    stock: 20
  },
  {
    id: 30, name: "Premium Yoga Mat", category: "Sports",
    subCategory: "Yoga", price: 899, oldPrice: 1199, rating: 4.8,
    image: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=700",
    description: "Comfortable non-slip mat for yoga and exercise.",
    colors: ["Purple", "Blue"], sizes: [],
    stock: 25
  },
  {
    id: 31, name: "Sports Water Bottle", category: "Sports",
    subCategory: "Fitness Accessories", price: 499, oldPrice: 699, rating: 4.5,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700",
    description: "Reusable bottle for workouts and outdoor activities.",
    colors: ["Black", "Blue"], sizes: ["750 ml", "1 L"],
    stock: 40
  },

  // BOOKS AND STATIONERY
  {
    id: 32, name: "The Art of Reading", category: "Books",
    subCategory: "Fiction", price: 399, oldPrice: 599, rating: 4.8,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700",
    description: "A great addition to your personal reading collection.",
    colors: [], sizes: [],
    stock: 30
  },
  {
    id: 33, name: "Creative Notebook Set", category: "Books",
    subCategory: "Stationery", price: 299, oldPrice: 449, rating: 4.6,
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=700",
    description: "Notebooks for planning, writing and creativity.",
    colors: ["Brown", "Blue"], sizes: [],
    stock: 35
  },

  // TOYS AND BABY PRODUCTS
  {
    id: 34, name: "Cute Teddy Bear", category: "Toys",
    subCategory: "Soft Toys", price: 699, oldPrice: 999, rating: 4.9,
    image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=700",
    description: "A soft and cuddly teddy bear.",
    colors: ["Brown"], sizes: [],
    stock: 20
  },
  {
    id: 35, name: "Building Blocks Set", category: "Toys",
    subCategory: "Educational Toys", price: 899, oldPrice: 1299, rating: 4.7,
    image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=700",
    description: "Creative building blocks for imaginative play.",
    colors: [], sizes: [],
    stock: 16
  },

  // GROCERY
  {
    id: 36, name: "Organic Fresh Fruits Box", category: "Grocery",
    subCategory: "Fresh Produce", price: 499, oldPrice: 649, rating: 4.8,
    image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=700",
    description: "A selection of fresh seasonal fruits.",
    colors: [], sizes: ["1 kg"],
    stock: 50
  },
  {
    id: 37, name: "Healthy Nuts Collection", category: "Grocery",
    subCategory: "Dry Fruits", price: 599, oldPrice: 799, rating: 4.7,
    image: "https://images.unsplash.com/photo-1505576633757-0ac1084af824?w=700",
    description: "A nutritious mix of nuts for everyday snacking.",
    colors: [], sizes: ["250 g", "500 g"],
    stock: 35
  },

  // KITCHEN APPLIANCES
  {
    id: 38, name: "Modern Coffee Maker", category: "Kitchen",
    subCategory: "Appliances", price: 3499, oldPrice: 4299, rating: 4.7,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700",
    description: "Coffee maker for your everyday coffee routine.",
    colors: ["Black", "Silver"], sizes: [],
    stock: 12
  },
  {
    id: 39, name: "Electric Kitchen Kettle", category: "Kitchen",
    subCategory: "Appliances", price: 1199, oldPrice: 1599, rating: 4.6,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSabtBap-q-rij0AzywgOhhJxOXpIVvMM6C1Sz8YL_C5xHnGWY1RpCUaK0&s=10",
    description: "Convenient electric kettle for your kitchen.",
    colors: ["White", "Black"], sizes: [],
    stock: 18
  },

  // AUTOMOTIVE
  {
    id: 40, name: "Car Interior Organizer", category: "Automotive",
    subCategory: "Car Accessories", price: 799, oldPrice: 1099, rating: 4.5,
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=700",
    description: "Keep your car essentials organized.",
    colors: ["Black"], sizes: [],
    stock: 20
  },
  {
    id: 41, name: "Motorcycle Riding Helmet", category: "Automotive",
    subCategory: "Bike Accessories", price: 1899, oldPrice: 2499, rating: 4.8,
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=700",
    description: "Protective helmet for motorcycle riders.",
    colors: ["Black", "White"], sizes: ["M", "L", "XL"],
    stock: 14
  }
];

export default products;
