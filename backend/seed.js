require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");

const shopkeepers = [
  { name: "Ramesh Electronics", email: "ramesh@shop.com", password: "shop123", role: "shopkeeper", location: "Mumbai", address: "Shop 12, Lamington Road, Grant Road, Mumbai, Maharashtra 400007" },
  { name: "Priya Fashion Store", email: "priya@shop.com", password: "shop123", role: "shopkeeper", location: "Delhi", address: "Shop 45, Lajpat Nagar Market, New Delhi, Delhi 110024" },
  { name: "Suresh Grocery Mart", email: "suresh@shop.com", password: "shop123", role: "shopkeeper", location: "Pune", address: "Shop 8, FC Road, Shivajinagar, Pune, Maharashtra 411005" },
  { name: "Anita Home Decor", email: "anita@shop.com", password: "shop123", role: "shopkeeper", location: "Bangalore", address: "Shop 22, Commercial Street, Bangalore, Karnataka 560001" },
  { name: "Vikram Sports World", email: "vikram@shop.com", password: "shop123", role: "shopkeeper", location: "Chennai", address: "Shop 5, Anna Nagar, Chennai, Tamil Nadu 600040" },
  { name: "Meena Beauty Hub", email: "meena@shop.com", password: "shop123", role: "shopkeeper", location: "Hyderabad", address: "Shop 18, Banjara Hills, Hyderabad, Telangana 500034" },
  { name: "Raj Organic Store", email: "raj@shop.com", password: "shop123", role: "shopkeeper", location: "Jaipur", address: "Shop 3, MI Road, Jaipur, Rajasthan 302001" },
  { name: "Sunita Kids Corner", email: "sunita@shop.com", password: "shop123", role: "shopkeeper", location: "Kolkata", address: "Shop 9, Park Street, Kolkata, West Bengal 700016" },
];

const admin = { name: "Admin", email: "sujal08.chouhan908@gmail.com", password: "Sujal@123", role: "admin" };

const customers = [
  { name: "Aarav Sharma", email: "aarav@gmail.com", password: "user123", role: "customer" },
  { name: "Sneha Patel", email: "sneha@gmail.com", password: "user123", role: "customer" },
  { name: "Rohit Verma", email: "rohit@gmail.com", password: "user123", role: "customer" },
  { name: "Pooja Singh", email: "pooja@gmail.com", password: "user123", role: "customer" },
  { name: "Karan Mehta", email: "karan@gmail.com", password: "user123", role: "customer" },
  { name: "Divya Nair", email: "divya@gmail.com", password: "user123", role: "customer" },
  { name: "Amit Joshi", email: "amit@gmail.com", password: "user123", role: "customer" },
  { name: "Neha Gupta", email: "neha@gmail.com", password: "user123", role: "customer" },
  { name: "Vikas Yadav", email: "vikas@gmail.com", password: "user123", role: "customer" },
  { name: "Riya Kapoor", email: "riya@gmail.com", password: "user123", role: "customer" },
];

// Extra images per category for slideshow
const extraImages = {
  Electronics: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&auto=format&fit=crop",
  ],
  Fashion: [
    "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&auto=format&fit=crop",
  ],
  Grocery: [
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506617420156-8e4536971650?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=600&auto=format&fit=crop",
  ],
  "Home Decor": [
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&auto=format&fit=crop",
  ],
  Sports: [
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=600&auto=format&fit=crop",
  ],
  Beauty: [
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=600&auto=format&fit=crop",
  ],
  Organic: [
    "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&auto=format&fit=crop",
  ],
  Kids: [
    "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=600&auto=format&fit=crop",
  ],
};

const rameshProducts = [
  { name: "Samsung 55\" 4K Smart TV", price: 45999, description: "Crystal clear 4K UHD display with built-in smart features, Netflix, YouTube and more", category: "Electronics", image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&auto=format&fit=crop" },
  { name: "Sony Bluetooth Headphones", price: 3499, description: "Premium noise cancelling wireless headphones with 30hr battery life", category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop" },
  { name: "Mechanical Keyboard RGB", price: 2799, description: "RGB backlit mechanical gaming keyboard with tactile switches", category: "Electronics", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop" },
  { name: "Wireless Mouse", price: 899, description: "Ergonomic wireless mouse with silent clicks and long battery life", category: "Electronics", image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=600&auto=format&fit=crop" },
  { name: "Smart Watch Series 8", price: 8999, description: "Health tracking smartwatch with GPS, heart rate and SpO2 monitor", category: "Electronics", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop" },
  { name: "Bluetooth Speaker", price: 3999, description: "Waterproof portable bluetooth speaker with 360 degree sound", category: "Electronics", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop" },
  { name: "Laptop Stand Adjustable", price: 1299, description: "Ergonomic aluminum adjustable laptop stand for better posture", category: "Electronics", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&auto=format&fit=crop" },
  { name: "Portable Power Bank 20000mAh", price: 1999, description: "Fast charging 20000mAh power bank with dual USB and Type-C ports", category: "Electronics", image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&auto=format&fit=crop" },
  { name: "Earbuds TWS Pro", price: 2199, description: "True wireless earbuds with active noise cancellation and 24hr battery", category: "Electronics", image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop" },
  { name: "LED Desk Lamp", price: 1199, description: "Adjustable LED desk lamp with USB charging port and eye protection", category: "Electronics", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop" },
  { name: "Webcam 1080p HD", price: 2499, description: "Full HD 1080p webcam with built-in microphone for video calls", category: "Electronics", image: "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=600&auto=format&fit=crop" },
  { name: "Portable SSD 1TB", price: 6999, description: "Ultra fast 1TB portable SSD with USB 3.2 Gen 2 speeds", category: "Electronics", image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop" },
  { name: "Wireless Charger Pad", price: 999, description: "15W fast wireless charging pad compatible with all Qi devices", category: "Electronics", image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600&auto=format&fit=crop" },
  { name: "USB-C Hub 7-in-1", price: 1599, description: "Multi-port USB-C hub with HDMI, SD card, USB 3.0 and PD charging", category: "Electronics", image: "https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=600&auto=format&fit=crop" },
  { name: "Mini Projector", price: 12999, description: "Portable HD mini projector for home theater experience", category: "Electronics", image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=600&auto=format&fit=crop" },
  { name: "Gaming Mouse Pad XL", price: 699, description: "Extra large non-slip gaming mouse pad with smooth surface", category: "Electronics", image: "https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=600&auto=format&fit=crop" },
  { name: "Tablet Stand Holder", price: 799, description: "Adjustable aluminum tablet and phone stand for desk use", category: "Electronics", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop" },
  { name: "HDMI Cable 4K 2m", price: 399, description: "High speed 4K HDMI 2.0 cable 2 meters with gold plated connectors", category: "Electronics", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
  { name: "Ring Light 10 inch", price: 1499, description: "10 inch LED ring light with tripod stand for photography and video", category: "Electronics", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop" },
  { name: "iPhone 14 Case", price: 599, description: "Premium leather protective case for iPhone 14 with card slots", category: "Electronics", image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=600&auto=format&fit=crop" },
];

const priyaProducts = [
  { name: "Floral Kurti Set", price: 1299, description: "Beautiful floral print kurti with matching palazzo pants", category: "Fashion", image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&auto=format&fit=crop" },
  { name: "Men's Slim Fit Jeans", price: 1599, description: "Stretchable slim fit denim jeans in dark blue wash", category: "Fashion", image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop" },
  { name: "Men's Formal Shirt", price: 899, description: "Premium cotton formal shirt perfect for office wear", category: "Fashion", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop" },
  { name: "Women's Handbag", price: 1999, description: "Stylish PU leather handbag with multiple compartments", category: "Fashion", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop" },
  { name: "Sports Sneakers", price: 2499, description: "Lightweight running shoes with cushioned sole and breathable mesh", category: "Fashion", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop" },
  { name: "Men's Casual T-Shirt", price: 499, description: "100% cotton round neck casual t-shirt available in multiple colors", category: "Fashion", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&auto=format&fit=crop" },
  { name: "Women's Sunglasses", price: 799, description: "UV400 protection stylish cat-eye sunglasses for women", category: "Fashion", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop" },
  { name: "Leather Wallet Men", price: 699, description: "Genuine leather slim bifold wallet with RFID protection", category: "Fashion", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop" },
  { name: "Women's Block Heels", price: 1799, description: "Comfortable block heel sandals perfect for parties and events", category: "Fashion", image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop" },
  { name: "Men's Chino Pants", price: 1299, description: "Slim fit chino pants in classic beige color", category: "Fashion", image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop" },
  { name: "Men's Winter Jacket", price: 2999, description: "Windproof and water resistant casual jacket for winter", category: "Fashion", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop" },
  { name: "Men's Loafers", price: 1899, description: "Comfortable slip-on leather loafers for casual and formal wear", category: "Fashion", image: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop" },
  { name: "Women's Leggings", price: 499, description: "High waist stretchable leggings for yoga and casual wear", category: "Fashion", image: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&auto=format&fit=crop" },
  { name: "Men's Polo T-Shirt", price: 799, description: "Premium pique cotton polo t-shirt with collar", category: "Fashion", image: "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=600&auto=format&fit=crop" },
  { name: "Women's Cotton Kurta", price: 999, description: "Straight cut cotton kurta with embroidery details", category: "Fashion", image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&auto=format&fit=crop" },
  { name: "Kids School Bag", price: 899, description: "Durable waterproof school backpack with multiple pockets", category: "Fashion", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop" },
  { name: "Women's Silk Saree", price: 3499, description: "Pure silk saree with golden zari border and blouse piece", category: "Fashion", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&auto=format&fit=crop" },
  { name: "Women's Crop Top", price: 599, description: "Trendy cotton crop top for casual and party wear", category: "Fashion", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&auto=format&fit=crop" },
  { name: "Printed Scarf", price: 349, description: "Lightweight printed chiffon scarf for all seasons", category: "Fashion", image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&auto=format&fit=crop" },
  { name: "Ethnic Dupatta", price: 399, description: "Beautifully embroidered ethnic dupatta in vibrant colors", category: "Fashion", image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&auto=format&fit=crop" },
];

const sureshProducts = [
  { name: "Basmati Rice 5kg", price: 599, description: "Premium aged long grain basmati rice with natural aroma", category: "Grocery", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop" },
  { name: "Toor Dal 1kg", price: 149, description: "Fresh and clean toor dal (pigeon peas) for everyday cooking", category: "Grocery", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop" },
  { name: "Sunflower Oil 1L", price: 179, description: "Refined sunflower cooking oil rich in Vitamin E", category: "Grocery", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop" },
  { name: "Whole Wheat Atta 10kg", price: 449, description: "100% whole wheat flour stone ground for soft rotis", category: "Grocery", image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop" },
  { name: "Green Tea 100 bags", price: 299, description: "Organic green tea bags with antioxidants for healthy living", category: "Grocery", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop" },
  { name: "Mixed Dry Fruits 500g", price: 699, description: "Premium mix of almonds, cashews, raisins and pistachios", category: "Grocery", image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&auto=format&fit=crop" },
  { name: "Pure Honey 500g", price: 349, description: "100% pure natural honey directly from beehives", category: "Grocery", image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop" },
  { name: "Turmeric Powder 200g", price: 89, description: "Pure organic turmeric powder with high curcumin content", category: "Grocery", image: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&auto=format&fit=crop" },
  { name: "Rolled Oats 1kg", price: 249, description: "Whole grain rolled oats for a healthy breakfast", category: "Grocery", image: "https://images.unsplash.com/photo-1614961233913-a5113a4a34ed?w=600&auto=format&fit=crop" },
  { name: "Virgin Coconut Oil 500ml", price: 299, description: "Cold pressed virgin coconut oil for cooking and hair care", category: "Grocery", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop" },
  { name: "Tomato Ketchup 1kg", price: 199, description: "Tangy and sweet tomato ketchup made from fresh tomatoes", category: "Grocery", image: "https://images.unsplash.com/photo-1558818498-28c1e002b655?w=600&auto=format&fit=crop" },
  { name: "Sugar 5kg", price: 299, description: "Pure refined white sugar for everyday use", category: "Grocery", image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&auto=format&fit=crop" },
  { name: "Moong Dal 1kg", price: 139, description: "Green whole moong dal rich in protein and fiber", category: "Grocery", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop" },
  { name: "Extra Virgin Olive Oil 500ml", price: 599, description: "Imported extra virgin olive oil cold pressed from fresh olives", category: "Grocery", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop" },
  { name: "Cornflakes 500g", price: 229, description: "Crunchy corn flakes breakfast cereal fortified with vitamins", category: "Grocery", image: "https://images.unsplash.com/photo-1521483451569-e33803c0330c?w=600&auto=format&fit=crop" },
  { name: "Amul Butter 500g", price: 249, description: "Fresh pasteurized butter made from pure cow milk", category: "Grocery", image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=600&auto=format&fit=crop" },
  { name: "Chana Dal 1kg", price: 129, description: "Split chickpeas dal high in protein for healthy meals", category: "Grocery", image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop" },
  { name: "Black Pepper 100g", price: 119, description: "Whole black pepper corns freshly sourced from Kerala", category: "Grocery", image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&auto=format&fit=crop" },
  { name: "Assorted Biscuits Pack", price: 199, description: "Assorted cream and butter biscuits family pack", category: "Grocery", image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&auto=format&fit=crop" },
  { name: "Iodized Salt 1kg", price: 29, description: "Double fortified iodized table salt for healthy cooking", category: "Grocery", image: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600&auto=format&fit=crop" },
];

const anitaProducts = [
  { name: "Scented Candle Set", price: 799, description: "Set of 3 aromatic scented candles in lavender, vanilla and rose", category: "Home Decor", image: "https://images.unsplash.com/photo-1602607144535-11be3d5e5e5e?w=600&auto=format&fit=crop" },
  { name: "Wooden Wall Clock", price: 1299, description: "Rustic handcrafted wooden wall clock 12 inch diameter", category: "Home Decor", image: "https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=600&auto=format&fit=crop" },
  { name: "Cushion Cover Set of 5", price: 699, description: "Printed cotton cushion covers in vibrant colors set of 5", category: "Home Decor", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop" },
  { name: "Artificial Succulent Pot", price: 499, description: "Realistic artificial succulent plant in ceramic pot", category: "Home Decor", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&auto=format&fit=crop" },
  { name: "Photo Frame Set of 3", price: 599, description: "Wooden photo frames in 3 different sizes for wall display", category: "Home Decor", image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop" },
  { name: "Ceramic Vase Set", price: 899, description: "Set of 2 handcrafted decorative ceramic vases", category: "Home Decor", image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=600&auto=format&fit=crop" },
  { name: "Fairy Lights 10m", price: 399, description: "Warm white LED fairy string lights 10 meters for decoration", category: "Home Decor", image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=600&auto=format&fit=crop" },
  { name: "Bathroom Accessories Set", price: 1199, description: "5 piece ceramic bathroom accessory set in white", category: "Home Decor", image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&auto=format&fit=crop" },
  { name: "Macrame Wall Hanging", price: 999, description: "Handmade boho macrame wall art for living room decor", category: "Home Decor", image: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&auto=format&fit=crop" },
  { name: "King Size Bed Sheet Set", price: 1499, description: "100% cotton king size bed sheet with 2 pillow covers", category: "Home Decor", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&auto=format&fit=crop" },
  { name: "Ultrasonic Aroma Diffuser", price: 1599, description: "Ultrasonic essential oil diffuser with LED mood light", category: "Home Decor", image: "https://images.unsplash.com/photo-1602607144535-11be3d5e5e5e?w=600&auto=format&fit=crop" },
  { name: "Round Decorative Mirror", price: 2499, description: "Round decorative wall mirror with golden metal frame", category: "Home Decor", image: "https://images.unsplash.com/photo-1618220179428-22790b461013?w=600&auto=format&fit=crop" },
  { name: "Knitted Throw Blanket", price: 1299, description: "Soft chunky knitted throw blanket for sofa and bed", category: "Home Decor", image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop" },
  { name: "5 Tier Wooden Bookshelf", price: 3999, description: "Sturdy 5 tier wooden bookshelf for home and office", category: "Home Decor", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop" },
  { name: "Bamboo Wind Chime", price: 449, description: "Natural bamboo wind chime for balcony and garden", category: "Home Decor", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
  { name: "Coir Doormat", price: 349, description: "Natural coir doormat with welcome print anti-slip backing", category: "Home Decor", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
  { name: "Bamboo Kitchen Organizer", price: 799, description: "Eco-friendly bamboo kitchen drawer and counter organizer", category: "Home Decor", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop" },
  { name: "Macrame Hanging Planter", price: 649, description: "Handmade macrame hanging planter for indoor plants", category: "Home Decor", image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&auto=format&fit=crop" },
  { name: "Metal Candle Holder Set", price: 549, description: "Set of 3 decorative metal candle holders in gold finish", category: "Home Decor", image: "https://images.unsplash.com/photo-1602607144535-11be3d5e5e5e?w=600&auto=format&fit=crop" },
  { name: "Embroidered Table Runner", price: 449, description: "Handcrafted embroidered table runner for dining table", category: "Home Decor", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop" },
];

const vikramProducts = [
  { name: "Cricket Bat Kashmir Willow", price: 1299, description: "Full size Kashmir willow cricket bat for professional play", category: "Sports", image: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&auto=format&fit=crop" },
  { name: "Football Nike Size 5", price: 899, description: "Official size 5 football with durable outer casing", category: "Sports", image: "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=600&auto=format&fit=crop" },
  { name: "Yoga Mat Premium", price: 799, description: "Non-slip premium yoga mat with carrying strap 6mm thick", category: "Sports", image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop" },
  { name: "Dumbbells Set 10kg", price: 1499, description: "Rubber coated hex dumbbells set for home workout", category: "Sports", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop" },
  { name: "Badminton Racket Set", price: 699, description: "Professional badminton racket set with 3 shuttlecocks", category: "Sports", image: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=600&auto=format&fit=crop" },
  { name: "Cycling Helmet", price: 1199, description: "Lightweight aerodynamic cycling helmet with ventilation", category: "Sports", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
  { name: "Resistance Bands Set", price: 499, description: "Set of 5 resistance bands for full body workout", category: "Sports", image: "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600&auto=format&fit=crop" },
  { name: "Swimming Goggles", price: 399, description: "Anti-fog UV protection swimming goggles for adults", category: "Sports", image: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=600&auto=format&fit=crop" },
  { name: "Skipping Rope Steel", price: 299, description: "Adjustable steel wire skipping rope with foam handles", category: "Sports", image: "https://images.unsplash.com/photo-1434682881908-b43d0467b798?w=600&auto=format&fit=crop" },
  { name: "Sports Water Bottle 1L", price: 349, description: "BPA free stainless steel insulated sports water bottle", category: "Sports", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop" },
];

const meenaProducts = [
  { name: "Lipstick Matte Collection", price: 299, description: "Long lasting matte lipstick available in 12 shades", category: "Beauty", image: "https://images.unsplash.com/photo-1586495777744-4e6232bf2177?w=600&auto=format&fit=crop" },
  { name: "Face Serum Vitamin C", price: 599, description: "Brightening vitamin C face serum for glowing skin", category: "Beauty", image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop" },
  { name: "Hair Dryer 2000W", price: 1299, description: "Professional 2000W hair dryer with ionic technology", category: "Beauty", image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&auto=format&fit=crop" },
  { name: "Kajal Black Intense", price: 149, description: "Waterproof intense black kajal for bold eye look", category: "Beauty", image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&auto=format&fit=crop" },
  { name: "Moisturizer SPF 50", price: 449, description: "Daily moisturizer with SPF 50 sun protection", category: "Beauty", image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&auto=format&fit=crop" },
  { name: "Nail Polish Set 12pc", price: 399, description: "Set of 12 vibrant nail polish colors long lasting formula", category: "Beauty", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&auto=format&fit=crop" },
  { name: "Face Wash Charcoal", price: 199, description: "Deep cleansing charcoal face wash for oily skin", category: "Beauty", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop" },
  { name: "Perfume Floral 50ml", price: 799, description: "Long lasting floral perfume with jasmine and rose notes", category: "Beauty", image: "https://images.unsplash.com/photo-1541643600914-78b084683702?w=600&auto=format&fit=crop" },
  { name: "Eyeshadow Palette", price: 549, description: "18 color eyeshadow palette with matte and shimmer shades", category: "Beauty", image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&auto=format&fit=crop" },
  { name: "Hair Straightener", price: 999, description: "Ceramic plates hair straightener with temperature control", category: "Beauty", image: "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600&auto=format&fit=crop" },
];

const rajProducts = [
  { name: "Organic Turmeric 500g", price: 199, description: "Pure organic turmeric powder from certified farms", category: "Organic", image: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&auto=format&fit=crop" },
  { name: "Cold Press Coconut Oil", price: 349, description: "100% pure cold pressed virgin coconut oil 500ml", category: "Organic", image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&auto=format&fit=crop" },
  { name: "Organic Honey Wild 250g", price: 449, description: "Raw wild forest honey with natural enzymes intact", category: "Organic", image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop" },
  { name: "Moringa Powder 200g", price: 299, description: "Organic moringa leaf powder superfood rich in nutrients", category: "Organic", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop" },
  { name: "Aloe Vera Gel Pure", price: 179, description: "100% pure aloe vera gel for skin and hair care", category: "Organic", image: "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&auto=format&fit=crop" },
  { name: "Chia Seeds 250g", price: 249, description: "Organic chia seeds rich in omega-3 and fiber", category: "Organic", image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&auto=format&fit=crop" },
  { name: "Quinoa 500g", price: 399, description: "Organic white quinoa high protein superfood grain", category: "Organic", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop" },
  { name: "Flaxseeds 500g", price: 149, description: "Organic golden flaxseeds rich in omega-3 fatty acids", category: "Organic", image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=600&auto=format&fit=crop" },
  { name: "Ashwagandha Powder", price: 299, description: "Pure ashwagandha root powder for stress relief", category: "Organic", image: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&auto=format&fit=crop" },
  { name: "Organic Green Tea 50g", price: 349, description: "Premium Darjeeling organic green tea loose leaf", category: "Organic", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop" },
];

const sunitaProducts = [
  { name: "LEGO Classic Set", price: 1499, description: "Classic LEGO building blocks set 500 pieces for kids", category: "Kids", image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop" },
  { name: "Kids Bicycle 16 inch", price: 3999, description: "16 inch kids bicycle with training wheels and bell", category: "Kids", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
  { name: "Stuffed Teddy Bear", price: 599, description: "Super soft plush teddy bear 30cm perfect gift for kids", category: "Kids", image: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&auto=format&fit=crop" },
  { name: "Kids Art Set 48pc", price: 799, description: "Complete art set with crayons, colors and sketch pens", category: "Kids", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&auto=format&fit=crop" },
  { name: "Remote Control Car", price: 1299, description: "High speed remote control car with rechargeable battery", category: "Kids", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
  { name: "Kids Puzzle 100pc", price: 399, description: "Colorful 100 piece jigsaw puzzle for kids 5+ years", category: "Kids", image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop" },
  { name: "Baby Rattle Set", price: 299, description: "Colorful BPA free baby rattle set for 0-12 months", category: "Kids", image: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&auto=format&fit=crop" },
  { name: "Kids Lunch Box", price: 449, description: "Stainless steel insulated kids lunch box with spoon", category: "Kids", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop" },
  { name: "Board Game Family", price: 899, description: "Fun family board game for 2-6 players ages 8+", category: "Kids", image: "https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=600&auto=format&fit=crop" },
  { name: "Kids Raincoat", price: 699, description: "Waterproof kids raincoat with hood available in 5 colors", category: "Kids", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connected");

  await User.deleteMany({});
  await Product.deleteMany({});
  console.log("🗑️  Cleared existing data");

  const hashedAdmin = await bcrypt.hash("Sujal@123", 10);
  await User.create({ ...admin, password: hashedAdmin });
  console.log("✅ Admin user created");

  const hashedShop = await bcrypt.hash("shop123", 10);
  const hashedUser = await bcrypt.hash("user123", 10);

  const createdShopkeepers = await User.insertMany(shopkeepers.map(s => ({ ...s, password: hashedShop })));
  await User.insertMany(customers.map(c => ({ ...c, password: hashedUser })));
  console.log(`✅ Seeded ${shopkeepers.length} shopkeepers`);
  console.log(`✅ Seeded ${customers.length} customers`);

  const addImages = (products, category) =>
    products.map(p => ({ ...p, images: [p.image, ...(extraImages[category] || [])] }));

  const productData = [
    ...addImages(rameshProducts, "Electronics").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[0]._id.toString(), shopkeeperName: createdShopkeepers[0].name })),
    ...addImages(priyaProducts, "Fashion").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[1]._id.toString(), shopkeeperName: createdShopkeepers[1].name })),
    ...addImages(sureshProducts, "Grocery").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[2]._id.toString(), shopkeeperName: createdShopkeepers[2].name })),
    ...addImages(anitaProducts, "Home Decor").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[3]._id.toString(), shopkeeperName: createdShopkeepers[3].name })),
    ...addImages(vikramProducts, "Sports").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[4]._id.toString(), shopkeeperName: createdShopkeepers[4].name })),
    ...addImages(meenaProducts, "Beauty").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[5]._id.toString(), shopkeeperName: createdShopkeepers[5].name })),
    ...addImages(rajProducts, "Organic").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[6]._id.toString(), shopkeeperName: createdShopkeepers[6].name })),
    ...addImages(sunitaProducts, "Kids").map((p) => ({ ...p, shopkeeperId: createdShopkeepers[7]._id.toString(), shopkeeperName: createdShopkeepers[7].name })),
  ];

  await Product.insertMany(productData);
  console.log(`✅ Seeded ${productData.length} products with images`);

  console.log("\n📋 Shopkeeper Logins:");
  shopkeepers.forEach((s) => console.log(`   ${s.name} → ${s.email} / ${s.password}`));
  console.log("\n👤 Customer Logins:");
  customers.forEach((c) => console.log(`   ${c.name} → ${c.email} / ${c.password}`));

  mongoose.disconnect();
  console.log("\n✅ Seeding complete!");
}

seed().catch((err) => { console.error("❌ Seed failed:", err.message); mongoose.disconnect(); });
