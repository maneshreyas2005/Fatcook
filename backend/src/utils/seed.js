import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';
import SectionImage from '../models/SectionImage.js';
import Festival from '../models/Festival.js';
import Discount from '../models/Discount.js';
import Review from '../models/Review.js';
import SiteSettings from '../models/SiteSettings.js';
import Dish from '../models/Dish.js';
import SignatureDish from '../models/SignatureDish.js';
import SectionContent from '../models/SectionContent.js';
import Cuisine from '../models/Cuisine.js';
import connectDB from '../config/database.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();
    
    const now = new Date();
    
    console.log('🌱 Starting database seeding...');
    
    // Clear existing data (optional - comment out for production)
    // await Promise.all([
    //   Admin.deleteMany({}),
    //   SectionImage.deleteMany({}),
    //   Festival.deleteMany({}),
    //   Discount.deleteMany({}),
    //   Review.deleteMany({}),
    //   SiteSettings.deleteMany({})
    // ]);
    
    // Create admin user
    let admin = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (!admin) {
      admin = await Admin.create({
        name: process.env.ADMIN_NAME || 'Fatcook Admin',
        email: process.env.ADMIN_EMAIL || 'admin@fatcook.in',
        password: process.env.ADMIN_PASSWORD || 'fatcook2024',
        role: 'superadmin'
      });
      console.log('✅ Admin user created');
    } else {
      console.log('ℹ️ Admin user already exists');
    }
    
    // Create site settings
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({
        restaurantName: 'FATCOOK',
        tagline: 'A World of Flavours, Made to Be Shared',
        description: 'Pure vegetarian multi-cuisine family restaurant in Baner, Pune. Serving memorable meals since 2016.',
        phoneNumbers: [
          { number: '7276007766', label: 'Primary' },
          { number: '9158287274', label: 'Secondary' }
        ],
        email: 'hello@fatcook.in',
        whatsappNumber: '7276007766',
        address: {
          line1: '17/2/1, Baner–Balewadi Road',
          line2: 'Opposite Aditya Shagun Society',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411045',
          googleMapsUrl: 'https://maps.app.goo.gl/fatcook-baner',
          googleMapsEmbedUrl: 'https://maps.google.com/maps?q=Fatcook%20Restaurant%2C%20Baner%2C%20Pune&t=&z=15&ie=UTF8&iwloc=&output=embed'
        },
        visitFeatures: [
          { icon: 'Utensils', title: 'Dine In', description: 'Spacious family seating with private dining options' },
          { icon: 'Truck', title: 'Takeaway', description: 'Quick pickup for your favourite dishes' },
          { icon: 'Globe', title: 'Online Order', description: 'Available on Zomato & Swiggy' },
          { icon: 'Star', title: 'Celebrations', description: 'Custom menus for birthdays & anniversaries' }
        ],
        hours: {
          lunch: { open: '12:00 PM', close: '3:30 PM' },
          dinner: { open: '7:00 PM', close: '11:00 PM' },
          note: 'Open 7 days a week'
        },
        socialLinks: {
          instagram: 'https://instagram.com/fatcookpune',
          facebook: 'https://facebook.com/fatcookpune',
          twitter: 'https://twitter.com/fatcookpune',
          youtube: 'https://youtube.com/@fatcookpune'
        },
        platformLinks: {
          zomato: 'https://zomato.com/fatcook-baner',
          swiggy: 'https://swiggy.com/fatcook-baner'
        },
        features: {
          jainFoodAvailable: true,
          onlineOrdering: true,
          tableBooking: true,
          privateDining: true,
          catering: true
        }
      });
      console.log('✅ Site settings created');
    } else {
      console.log('ℹ️ Site settings already exist');
    }
    
    // Create sample section images
    const imageCount = await SectionImage.countDocuments();
    if (imageCount === 0) {
      const sampleImages = [
        { sectionId: 'hero', imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1920&q=80', altText: 'Fatcook hero banner', order: 1, uploadedBy: admin._id },
        { sectionId: 'brand', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', altText: 'Fatcook restaurant interior', order: 1, uploadedBy: admin._id },
        { sectionId: 'signature', imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80', altText: 'Paneer Peshawari', order: 1, uploadedBy: admin._id },
        { sectionId: 'signature', imageUrl: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=800&q=80', altText: 'Masala Garlic Bread', order: 2, uploadedBy: admin._id },
        { sectionId: 'signature', imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80', altText: 'Nachos N Salsa', order: 3, uploadedBy: admin._id },
        { sectionId: 'signature', imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80', altText: 'FatCook Special Pasta', order: 4, uploadedBy: admin._id },
        { sectionId: 'signature', imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', altText: 'Hot Brownie with Ice Cream', order: 5, uploadedBy: admin._id },
        { sectionId: 'cuisines', imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80', altText: 'North Indian cuisine', order: 1, uploadedBy: admin._id },
        { sectionId: 'cuisines', imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80', altText: 'Italian cuisine', order: 2, uploadedBy: admin._id },
        { sectionId: 'cuisines', imageUrl: 'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80', altText: 'Mexican cuisine', order: 3, uploadedBy: admin._id },
        { sectionId: 'cuisines', imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80', altText: 'Continental cuisine', order: 4, uploadedBy: admin._id },
        { sectionId: 'cuisines', imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80', altText: 'Oriental cuisine', order: 5, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', altText: 'Restaurant interior', order: 1, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80', altText: 'Paneer Peshawari', order: 2, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80', altText: 'Margherita pizza', order: 3, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&q=80', altText: 'Family dining', order: 4, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80', altText: 'Nachos platter', order: 5, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80', altText: 'Special pasta', order: 6, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80', altText: 'Bar area', order: 7, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80', altText: 'Hakka noodles', order: 8, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', altText: 'Hot brownie dessert', order: 9, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80', altText: 'Private dining', order: 10, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80', altText: 'Loaded nachos', order: 11, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80', altText: 'Grilled vegetables', order: 12, uploadedBy: admin._id },
        { sectionId: 'story', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', altText: 'Our story', order: 1, uploadedBy: admin._id }
      ];
      
      await SectionImage.insertMany(sampleImages);
      console.log('✅ Sample section images created');
    } else {
      console.log('ℹ️ Section images already exist');
    }
    
    // Create sample festivals
    const festivalCount = await Festival.countDocuments();
    if (festivalCount === 0) {
      const now = new Date();
      const sampleFestivals = [
        {
          name: 'Diwali Special Menu',
          description: 'Celebrate the festival of lights with our exclusive Diwali thali featuring traditional sweets, savory snacks, and festive drinks.',
          startDate: new Date(now.getFullYear(), 10, 1),
          endDate: new Date(now.getFullYear(), 10, 15),
          badgeColor: 'fatcook-yellow',
          isPublished: true,
          priority: 10,
          createdBy: admin._id,
          publishedAt: new Date()
        },
        {
          name: 'Christmas & New Year Feast',
          description: 'Ring in the holidays with our special Christmas and New Year menu featuring continental favorites and festive desserts.',
          startDate: new Date(now.getFullYear(), 11, 20),
          endDate: new Date(now.getFullYear() + 1, 0, 5),
          badgeColor: 'fatcook-magenta',
          isPublished: true,
          priority: 8,
          createdBy: admin._id,
          publishedAt: new Date()
        }
      ];
      
      await Festival.insertMany(sampleFestivals);
      console.log('✅ Sample festivals created');
    } else {
      console.log('ℹ️ Festivals already exist');
    }
    
    // Create sample discounts
    const discountCount = await Discount.countDocuments();
    if (discountCount === 0) {
      const sampleDiscounts = [
        {
          name: 'Weekend Special',
          description: 'Enjoy 20% off on all main course items during weekends.',
          code: 'WEEKEND20',
          discountType: 'percentage',
          discountValue: 20,
          minOrderAmount: 500,
          validFrom: new Date(now.getFullYear(), 0, 1),
          validUntil: new Date(now.getFullYear(), 11, 31),
          applicableSections: ['signature', 'cuisines'],
          isPublished: true,
          createdBy: admin._id,
          publishedAt: new Date()
        },
        {
          name: 'Family Dinner Offer',
          description: 'Flat ₹200 off on orders above ₹1500 for family dining.',
          code: 'FAMILY200',
          discountType: 'flat',
          discountValue: 200,
          minOrderAmount: 1500,
          validFrom: new Date(now.getFullYear(), 0, 1),
          validUntil: new Date(now.getFullYear(), 11, 31),
          applicableSections: ['all'],
          isPublished: true,
          createdBy: admin._id,
          publishedAt: new Date()
        },
        {
          name: 'First Order Discount',
          description: 'Get 15% off on your first online order.',
          code: 'WELCOME15',
          discountType: 'percentage',
          discountValue: 15,
          minOrderAmount: 300,
          maxDiscountAmount: 200,
          validFrom: new Date(now.getFullYear(), 0, 1),
          validUntil: new Date(now.getFullYear(), 11, 31),
          applicableSections: ['all'],
          isPublished: true,
          usageLimit: 1000,
          createdBy: admin._id,
          publishedAt: new Date()
        }
      ];
      
      await Discount.insertMany(sampleDiscounts);
      console.log('✅ Sample discounts created');
    } else {
      console.log('ℹ️ Discounts already exist');
    }
    
    // Create sample reviews
    const reviewCount = await Review.countDocuments();
    if (reviewCount === 0) {
      const sampleReviews = [
        {
          customerName: 'Priya Sharma',
          customerEmail: 'priya.sharma@email.com',
          customerPhone: '9876543210',
          rating: 5,
          title: 'Best vegetarian restaurant in Pune!',
          comment: 'The Paneer Peshawari is hands down the best I\'ve had in Pune. My family and I come here every other weekend. The ambiance is perfect for family dinners — warm, welcoming, and the staff remembers your preferences.',
          tags: ['Family Dining', 'Regular Customer'],
          visitDate: new Date(now.getFullYear(), 2, 15),
          isVerified: true,
          isPublished: true,
          isFeatured: true
        },
        {
          customerName: 'Rohit Mehta',
          customerEmail: 'rohit.mehta@email.com',
          customerPhone: '9876543211',
          rating: 5,
          title: 'Great Jain food options',
          comment: 'Finally a place that does Jain food properly without compromising on flavour. The FatCook Special Pasta (Jain version) is incredible. Great spot for both casual meals and special occasions.',
          tags: ['Jain Friendly', 'Italian'],
          visitDate: new Date(now.getFullYear(), 0, 20),
          isVerified: true,
          isPublished: true,
          isFeatured: true
        },
        {
          customerName: 'Anjali Deshpande',
          customerEmail: 'anjali.d@email.com',
          customerPhone: '9876543212',
          rating: 5,
          title: 'Perfect for celebrations',
          comment: 'Celebrated my parents\' 30th anniversary here. The team went above and beyond — customised menu, beautiful setup, and the food was exceptional. The Mexican platter and hot brownie were highlights.',
          tags: ['Celebrations', 'Mexican', 'Desserts'],
          visitDate: new Date(now.getFullYear() - 1, 10, 10),
          isVerified: true,
          isPublished: true
        }
      ];
      
      await Review.insertMany(sampleReviews);
      console.log('✅ Sample reviews created');
    } else {
      console.log('ℹ️ Reviews already exist');
    }
    
    // Create sample dishes
    const dishCount = await Dish.countDocuments();
    if (dishCount === 0) {
      const sampleDishes = [
        {
          name: 'Paneer Tikka',
          description: 'Yoghurt-marinated paneer, tandoor-charred, mint chutney',
          price: 365,
          category: 'north-indian',
          tags: ['bestseller', 'chefspecial'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '20-25 minutes',
          cuisineType: 'north-indian',
          sortOrder: 1
        },
        {
          name: 'Masala Garlic Bread',
          description: 'Herb garlic butter, spiced tomato mix, melted cheese',
          price: 295,
          category: 'starters',
          tags: ['popular'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '10-15 minutes',
          cuisineType: 'continental',
          sortOrder: 2
        },
        {
          name: 'Butter Chicken',
          description: 'Tender chicken in creamy tomato-onion gravy, kasuri methi, butter finish',
          price: 420,
          category: 'north-indian',
          tags: ['bestseller'],
          isVegetarian: false,
          isAvailable: true,
          preparationTime: '30-35 minutes',
          cuisineType: 'north-indian',
          sortOrder: 3
        },
        {
          name: 'Dal Makhani',
          description: 'Slow-cooked black lentils, cream, butter, overnight simmer',
          price: 295,
          category: 'north-indian',
          tags: ['popular', 'vegetarian'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '25-30 minutes',
          cuisineType: 'north-indian',
          sortOrder: 4
        },
        {
          name: 'Italian Pasta Combo',
          description: 'Penne, pink sauce, sundried tomatoes, olives, chilli',
          price: 395,
          category: 'italian',
          tags: ['newarrival'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '20-25 minutes',
          cuisineType: 'italian',
          sortOrder: 5
        },
        {
          name: 'Chocolate Mousse',
          description: 'Dark chocolate, whipped cream, berry compote',
          price: 245,
          category: 'desserts',
          tags: ['seasonal'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '10 minutes',
          cuisineType: 'italian',
          sortOrder: 6
        },
        {
          name: 'Gulab Jamun',
          description: 'Khoya dumplings, rose-cardamom syrup, pistachios',
          price: 195,
          category: 'desserts',
          tags: ['seasonal'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '5 minutes',
          cuisineType: 'italian',
          sortOrder: 7
        },
        {
          name: 'Veg Hakka Noodles',
          description: 'Wok-tossed noodles, vegetables, soy-garlic sauce',
          price: 285,
          category: 'oriental',
          tags: ['popular'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '15-20 minutes',
          cuisineType: 'chinese',
          sortOrder: 8
        },
        {
          name: 'Mexican Burrito Bowl',
          description: 'Cilantro rice, black beans, corn salsa, guac, sour cream',
          price: 375,
          category: 'mexican',
          tags: ['popular'],
          isVegetarian: false,
          isAvailable: true,
          preparationTime: '20-25 minutes',
          cuisineType: 'mexican',
          sortOrder: 9
        },
        {
          name: 'Paneer Tikka Pizza',
          description: 'Tandoori paneer with mint chutney on classic pizza base',
          price: 450,
          category: 'italian',
          tags: ['bestseller', 'newarrival'],
          isVegetarian: true,
          isAvailable: true,
          preparationTime: '25-30 minutes',
          cuisineType: 'italian',
          sortOrder: 10
        }
      ];
      
      await Dish.insertMany(sampleDishes);
      console.log('✅ Sample dishes created');
    } else {
      console.log('ℹ️ Dishes already exist');
    }

    // Create default signature dishes
    const signatureDishCount = await SignatureDish.countDocuments();
    if (signatureDishCount === 0) {
      await SignatureDish.insertMany([
        {
          name: 'Paneer Peshawari',
          description: 'Tender paneer cubes simmered in a rich, aromatic tomato-onion gravy infused with traditional Peshawari spices and finished with a touch of cream.',
          imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80',
          price: 385,
          tags: ['North Indian', 'Signature'],
          isVegetarian: true,
          isJain: false,
          isFavourite: true,
          aspectClass: 'aspect-[4/5]',
          order: 0,
          isAvailable: true,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Masala Garlic Bread',
          description: 'Artisan bread slathered with herb-infused garlic butter, topped with a spiced tomato-onion mix and melted cheese — a desi twist on an Italian classic.',
          imageUrl: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=800&q=80',
          price: 295,
          tags: ['Fusion', 'Starter'],
          isVegetarian: true,
          isJain: true,
          isFavourite: true,
          aspectClass: 'aspect-[4/3]',
          order: 1,
          isAvailable: true,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Nachos N Salsa',
          description: 'Crispy corn tortilla chips layered with refried beans, jalapeños, molten cheese, fresh pico de gallo, guacamole and sour cream.',
          imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80',
          price: 345,
          tags: ['Mexican', 'Sharing'],
          isVegetarian: true,
          isJain: false,
          isFavourite: true,
          aspectClass: 'aspect-square',
          order: 2,
          isAvailable: true,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'FatCook Special Pasta',
          description: 'Hand-tossed penne in our signature creamy pink sauce with sundried tomatoes, olives, bell peppers and a hint of chilli flakes.',
          imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80',
          price: 395,
          tags: ['Italian', 'Signature'],
          isVegetarian: true,
          isJain: true,
          isFavourite: true,
          aspectClass: 'aspect-[4/3]',
          order: 3,
          isAvailable: true,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Hot Brownie with Ice Cream',
          description: 'Warm, fudgy chocolate brownie crowned with vanilla bean ice cream, drizzled with chocolate sauce and chopped nuts.',
          imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80',
          price: 295,
          tags: ['Dessert', 'Signature'],
          isVegetarian: true,
          isJain: true,
          isFavourite: true,
          aspectClass: 'aspect-[4/5]',
          order: 4,
          isAvailable: true,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
      ]);
      console.log('✅ Sample signature dishes created');
    } else {
      console.log('ℹ️ Signature dishes already exist');
    }

    // Ensure 3 hero slides exist for Hero Slider
    const heroSlideCount = await SectionImage.countDocuments({ sectionId: 'hero' });
    if (heroSlideCount === 0) {
      await SectionImage.insertMany([
        {
          sectionId: 'hero',
          imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1920&q=85',
          altText: 'Vibrant bowl of freshly prepared vegetarian multi-cuisine dishes at Fatcook',
          caption: 'Multi-Cuisine Vegetarian Dining',
          order: 0,
          isActive: true,
          uploadedBy: admin._id,
        },
        {
          sectionId: 'hero',
          imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=1920&q=85',
          altText: 'Artisan vegetarian gourmet meal served fresh at Fatcook',
          caption: 'Freshly Crafted Every Day',
          order: 1,
          isActive: true,
          uploadedBy: admin._id,
        },
        {
          sectionId: 'hero',
          imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&q=85',
          altText: 'Warm family dining atmosphere inside Fatcook Baner, Pune',
          caption: 'Warm Family Dining Since 2016',
          order: 2,
          isActive: true,
          uploadedBy: admin._id,
        },
      ]);
      console.log('✅ Hero slider images seeded');
    }

    // Ensure Brand Introduction & Our Story structured content exist
    const brandExists = await SectionContent.findOne({ sectionKey: 'brand' });
    if (!brandExists) {
      await SectionContent.create({
        sectionKey: 'brand',
        eyebrow: 'BRAND INTRODUCTION',
        heading: 'More Than Just a Meal.',
        paragraphs: [
          'Since 2016, Fatcook has been a gathering place for families and friends seeking exceptional vegetarian dining in Baner, Pune. What began as a vision to bring diverse culinary traditions under one roof has blossomed into a beloved neighbourhood institution.',
          'Our kitchen celebrates the richness of global vegetarian cuisine — from the aromatic spices of North Indian curries to the comforting embrace of handmade Italian pasta, from the vibrant zing of Mexican street food to the refined elegance of Continental classics, and the delicate balance of Oriental flavours.',
          'Every dish is crafted with care, using fresh ingredients and time-honoured techniques. We proudly offer pure vegetarian fare with Jain-friendly options, ensuring everyone at the table finds something to love.',
        ],
        badges: [
          { label: 'Pure Vegetarian', color: 'fatcook-yellow' },
          { label: 'Jain Options Available', color: 'fatcook-magenta' },
          { label: 'Family Dining', color: 'warm-amber' },
        ],
        stat: { value: '8+', label: 'Years of Service' },
        imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80',
        imageAlt: 'Fatcook restaurant interior with warm lighting and family dining',
        updatedBy: admin._id,
      });
      console.log('✅ Brand Introduction content seeded');
    }

    const storyExists = await SectionContent.findOne({ sectionKey: 'story' });
    if (!storyExists) {
      await SectionContent.create({
        sectionKey: 'story',
        eyebrow: 'OUR STORY',
        heading: 'Good Food Brings People Together.',
        subheading: 'Eight years, countless meals, and one unwavering belief: the best moments happen around the table.',
        storyPoints: [
          {
            icon: 'Heart',
            title: 'Family First',
            description: "Founded by a family that believes the best memories are made around a shared table. Every recipe carries a story, every dish carries love.",
            order: 0,
          },
          {
            icon: 'Users',
            title: 'Community Rooted',
            description: "From birthday celebrations to Sunday family lunches, Fatcook has been part of Baner's milestones for over eight years. We grow as you grow.",
            order: 1,
          },
          {
            icon: 'Leaf',
            title: 'Pure Vegetarian Philosophy',
            description: 'Not a compromise, but a celebration. We prove vegetarian cuisine can be diverse, indulgent, and deeply satisfying across every culinary tradition.',
            order: 2,
          },
          {
            icon: 'Award',
            title: 'Quality Without Compromise',
            description: "Fresh ingredients sourced daily, spices ground in-house, dough fermented overnight. The details you don't see are the ones you taste.",
            order: 3,
          },
        ],
        timeline: [
          { year: '2016', title: 'The Beginning', detail: 'Fatcook opens its doors on Baner–Balewadi Road with a vision: pure vegetarian, multi-cuisine, family dining.', order: 0 },
          { year: '2018', title: 'Menu Expansion', detail: 'Italian and Mexican cuisines added. The FatCook Special Pasta becomes an instant signature dish.', order: 1 },
          { year: '2020', title: 'Resilience', detail: 'Adapted through challenging times, introducing contactless dining and expanded delivery partnerships.', order: 2 },
          { year: '2022', title: 'Renovation', detail: 'Interior refresh with private dining spaces, enhanced ambiance, and dedicated family celebration areas.', order: 3 },
          { year: '2024', title: 'Today', detail: 'Eight years strong. Serving generations of families. Still the same passion, still the same table.', order: 4 },
        ],
        updatedBy: admin._id,
      });
      console.log('✅ Our Story & Timeline content seeded');
    }

    // Seed 5 default cuisines
    const cuisineCount = await Cuisine.countDocuments();
    if (cuisineCount === 0) {
      await Cuisine.insertMany([
        {
          name: 'North Indian',
          slug: 'north-indian',
          description: 'Rich curries, tandoori specialties, and comforting dals — the heart of Indian vegetarian cuisine.',
          imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80',
          icon: 'UtensilsCrossed',
          accentColor: 'fatcook-yellow',
          popularDishes: ['Paneer Butter Masala', 'Dal Makhani', 'Tandoori Roti', 'Jeera Rice'],
          menuCategory: 'north-indian',
          order: 0,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Italian',
          slug: 'italian',
          description: 'Handmade pastas, wood-fired pizzas, and authentic risottos crafted with imported ingredients.',
          imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80',
          icon: 'Pizza',
          accentColor: 'fatcook-magenta',
          popularDishes: ['Margherita Pizza', 'Penne Arrabbiata', 'Risotto Funghi', 'Tiramisu'],
          menuCategory: 'italian',
          order: 1,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Mexican',
          slug: 'mexican',
          description: 'Bold flavours, fresh salsas, and hearty portions — a fiesta of vegetarian Mexican favourites.',
          imageUrl: 'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80',
          icon: 'Utensils',
          accentColor: 'warm-amber',
          popularDishes: ['Veg Burrito Bowl', 'Quesadillas', 'Enchiladas', 'Churros'],
          menuCategory: 'mexican',
          order: 2,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Continental',
          slug: 'continental',
          description: 'European-inspired classics — grilled vegetables, herb-infused preparations, and elegant plating.',
          imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
          icon: 'UtensilsCrossed',
          accentColor: 'deep-olive',
          popularDishes: ['Grilled Veg Platter', 'Herb Rice', 'Creamy Mushroom Soup', 'Chocolate Mousse'],
          menuCategory: 'starters',
          order: 3,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
        {
          name: 'Oriental',
          slug: 'oriental',
          description: 'Wok-tossed noodles, dim sums, and aromatic stir-fries balancing sweet, sour, and umami.',
          imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80',
          icon: 'Wheat',
          accentColor: 'fatcook-yellow',
          popularDishes: ['Hakka Noodles', 'Veg Manchurian', 'Steamed Dim Sums', 'Fried Rice'],
          menuCategory: 'oriental',
          order: 4,
          isPublished: true,
          createdBy: admin._id,
          updatedBy: admin._id,
        },
      ]);
      console.log('✅ Cuisines seeded');
    }

    // Seed default gallery items if gallery section has < 2 images
    const galleryCount = await SectionImage.countDocuments({ sectionId: 'gallery' });
    if (galleryCount < 2) {
      await SectionImage.deleteMany({ sectionId: 'gallery' });
      await SectionImage.insertMany([
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80', altText: 'Fatcook restaurant interior with warm ambient lighting', category: 'Interior', size: 'large', order: 0, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80', altText: 'Paneer Peshawari - signature North Indian dish', category: 'Food', size: 'medium', order: 1, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&q=80', altText: 'Wood-fired Margherita pizza fresh from the oven', category: 'Food', size: 'medium', order: 2, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=800&q=80', altText: 'Family enjoying dinner at Fatcook', category: 'Atmosphere', size: 'large', order: 3, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1551504372-1557358c14c4?w=800&q=80', altText: 'Mexican nachos platter with fresh salsa and guacamole', category: 'Food', size: 'small', order: 4, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=800&q=80', altText: 'FatCook Special Pasta in creamy pink sauce', category: 'Food', size: 'small', order: 5, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80', altText: 'Restaurant bar and seating area', category: 'Interior', size: 'medium', order: 6, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=800&q=80', altText: 'Oriental vegetable hakka noodles', category: 'Food', size: 'small', order: 7, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', altText: 'Hot chocolate brownie with vanilla ice cream', category: 'Food', size: 'small', order: 8, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&q=80', altText: 'Warm dinner celebration at Fatcook', category: 'Atmosphere', size: 'medium', order: 9, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800&q=80', altText: 'Loaded nachos with cheese and jalapenos', category: 'Food', size: 'small', order: 10, isActive: true, uploadedBy: admin._id },
        { sectionId: 'gallery', imageUrl: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80', altText: 'Fresh seasonal vegetarian platter', category: 'Food', size: 'medium', order: 11, isActive: true, uploadedBy: admin._id },
      ]);
      console.log('✅ Gallery items seeded');
    }
    
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   Admin: ${process.env.ADMIN_EMAIL} / ${process.env.ADMIN_PASSWORD}`);
    console.log(`   API Base: http://localhost:${process.env.PORT || 5000}/api`);
    console.log(`   Client URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();