export const db: any = {
  users: [] as any[],
  stores: [] as any[],
  products: [] as any[],
  categories: [] as any[],
  orders: [] as any[],
  transactions: [] as any[],
  promotions: [] as any[],
};

export const currentUserId = { value: 'admin-1' };

const now = () => new Date().toISOString();
const IMG = (seed: string, w = 400, h = 300) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const AVATAR = (name: string) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=128`;

const admin: any = { id: 'admin-1', firstName: 'Admin', lastName: 'User', email: 'admin@example.test', phone: null, role: 'admin', status: 'active', avatarUrl: AVATAR('Admin User'), emailVerified: true, phoneVerified: false, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' };
db.users.push(admin);

const cats = ['Crafts', 'Food', 'Textiles', 'Jewelry', 'Woodwork', 'Baskets', 'Spices', 'Art', 'Music', 'Clothing'];
cats.forEach((name, idx) => db.categories.push({ id: `cat-${idx + 1}`, name, count: 10 }));

const firstNames = ['Andry','Nomena','Tiana','Lova','Hery','Miora','Fara','Ravo','Lalaina','Voahirana','Hasina','Mamy','Zo','Toky','Sitraka','Fenitra','Nirina','Onja','Soa','Vola'];
const lastNames = ['Rakoto','Rabe','Rasoa','Ranaivo','Ravelo','Razafy','Andria','Rajao','Rakotoarisoa','Randria'];
const storeSuffixes = ['Artisanat','Boutique','Atelier','Fivarotana','Crafts'];
const storeName = (i: number) => `${firstNames[(i - 1) % firstNames.length]} ${storeSuffixes[Math.floor((i - 1) / firstNames.length) % storeSuffixes.length]}`;

const productNamesByCategory: Record<string, string[]> = {
  Crafts: ['Woven Wall Hanging','Handmade Soap Set','Clay Pot','Recycled Glass Vase','Beaded Bracelet','Macrame Plant Hanger','Ceramic Mug','Leather Wallet','Paper Mache Mask','Embroidered Pouch','Bamboo Fan','Carved Figurine'],
  Food: ['Vanilla Beans (50g)','Cloves (100g)','Dried Mango Slices','Honey Jar 250g','Coconut Oil 500ml','Pepper Berries 50g','Cassava Chips','Banana Chips','Palm Sugar 500g','Rice Cake','Dried Fish','Spiced Tea'],
  Textiles: ['Lamba Arindrano','Cotton Scarf','Silk Shawl','Embroidered Tablecloth','Woven Placemat Set','Bamboo Fiber Towel','Indigo Dyed Fabric','Patchwork Quilt','Linen Napkin Set','Traditional Lamba','Cotton Wrap','Silk Ribbon'],
  Jewelry: ['Silver Ring','Beaded Necklace','Amber Pendant','Shell Earrings','Brass Bangle','Gemstone Bracelet','Pearl Drop Earrings','Copper Cuff','Beaded Anklet','Carved Bone Pendant','Gold Plated Chain','Stone Brooch'],
  Woodwork: ['Carved Wooden Spoon','Mahogany Bowl','Wooden Cutting Board','Carved Mask','Wooden Toy Car','Teak Coaster Set','Carved Statue','Wooden Jewelry Box','Bamboo Lamp','Carved Walking Stick','Wooden Comb','Carved Panel'],
  Baskets: ['Raffia Basket Large','Woven Market Basket','Bamboo Fruit Basket','Palm Leaf Tray','Storage Basket Set','Handwoven Tote','Rice Winnowing Basket','Decorative Basket','Picnic Basket','Laundry Basket','Bread Basket','Fruit Tray'],
  Spices: ['Black Pepper 100g','Turmeric Powder 200g','Ginger Powder 150g','Cardamom Pods 50g','Nutmeg Whole','Clove Powder 100g','Cinnamon Powder','Vanilla Extract','Chili Flakes 50g','Curry Blend 200g','Mixed Herbs','Lemongrass Powder'],
  Art: ['Oil Painting Landscape','Watercolor Print','Woodcut Print','Charcoal Sketch','Acrylic Canvas','Batik Art Piece','Collage Artwork','Pastel Drawing','Ink Illustration','Mixed Media Art','Portrait Sketch','Landscape Print'],
  Music: ['Valiha (Bamboo Tube Zither)','Kabosy (Guitar)','Marovany (Box Zither)','Sodina (Flute)','Djembe Drum','Shaker Set','Rain Stick','Wooden Xylophone','Thumb Piano','Hand Bell Set','Gourd Rattle','Bamboo Chime'],
  Clothing: ['Embroidered Shirt','Cotton Wrap Skirt','Linen Tunic','Silk Blouse','Traditional Lamba Men','Crochet Top','Woven Belt','Embroidered Dress','Cotton Shorts','Linen Jacket','Printed Sarong','Knit Cardigan'],
};

for (let i = 1; i <= 100; i++) {
  const bfn = firstNames[(i - 1) % firstNames.length];
  const bln = lastNames[Math.floor((i - 1) / firstNames.length) % lastNames.length];
  db.users.push({ id: `buyer-${i}`, firstName: bfn, lastName: bln, email: `buyer${i}@example.test`, phone: `+26134000${String(i).padStart(4, '0')}`, role: 'buyer', status: 'active', avatarUrl: AVATAR(`${bfn} ${bln}`), emailVerified: true, phoneVerified: true, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' });
  const sfn = firstNames[(i - 1) % firstNames.length];
  const sln = lastNames[Math.floor((i - 1) / firstNames.length) % lastNames.length];
  db.users.push({ id: `seller-${i}`, firstName: sfn, lastName: sln, email: `seller${i}@example.test`, phone: `+2613411${String(i).padStart(5, '0')}`, role: 'seller', status: 'active', avatarUrl: AVATAR(`${sfn} ${sln}`), emailVerified: true, phoneVerified: true, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' });
}

for (let i = 1; i <= 100; i++) {
  const catIdx = (i - 1) % cats.length;
  const catName = cats[catIdx];
  const prodCount = 5 + (i % 10);

  db.stores.push({
    id: `store-${i}`, name: storeName(i), slug: `store-${i}`,
    logoUrl: IMG(`store-logo-${i}`, 200, 200), coverUrl: IMG(`store-cover-${i}`, 800, 300),
    verified: i % 3 === 0, rating: 3.5 + (i % 15) / 10, reviewsCount: 10 + i * 3,
    productsCount: prodCount, location: ['Antananarivo','Toamasina','Fianarantsoa','Mahajanga','Antsiranana','Toliara','Antsirabe','Morondava','Sambava','Manakara'][i % 10],
    joinedYear: '2024', followersCount: i * 5, description: `Handmade goods from ${storeName(i)}.`,
    isOpen: true, sellerId: `seller-${i}`,
    specialtyCategory: catName,
  });

  for (let p = 1; p <= prodCount; p++) {
    const productId = `${i}-${p}`;
    const nameList = productNamesByCategory[catName] || [];
    const productName = nameList.length ? nameList[(p - 1) % nameList.length] : `${catName} item ${p}`;
    db.products.push({
      id: `product-${productId}`, name: productName, brand: 'Nova', price: 1000 + (p % 20) * 500,
      rating: 3.5 + (p % 10) / 10, reviewsCount: 1 + (p % 30),
      storeId: `store-${i}`, storeName: storeName(i), categoryId: `cat-${catIdx + 1}`, categoryName: catName,
      images: [{ path: IMG(`product-${catName.toLowerCase()}-${productId}`, 400, 300), isDefault: true }, { path: IMG(`product-${catName.toLowerCase()}-${productId}-2`, 400, 300), isDefault: false }, { path: IMG(`product-${catName.toLowerCase()}-${productId}-3`, 400, 300), isDefault: false }],
      stock: 5 + (p % 50), tags: [catName.toLowerCase(), 'mock'],
      description: `Handcrafted ${productName} from ${storeName(i)}.`, specs: { Weight: `${100 + p}g` }, variants: [],
      status: 'active',
    });
  }
}

// Fix productsCount
db.stores.forEach((st: any) => {
  st.productsCount = db.products.filter((p: any) => p.storeId === st.id).length;
});

// Fix category counts
db.categories.forEach((c: any) => {
  c.count = db.products.filter((p: any) => p.categoryId === c.id).length;
});

for (let i = 1; i <= 100; i++) {
  const prod = db.products[(i - 1) % db.products.length];
  db.orders.push({
    id: `order-${i}`, status: ['pending', 'confirmed', 'shipped', 'delivered'][i % 4],
    buyerId: `buyer-${i}`, sellers: [{ id: `seller-${i}` }],
    items: [{ productId: prod.id, productName: prod.name, image: prod.images[0]?.path ?? '', price: prod.price, qty: 1 + (i % 3), sellerName: prod.storeName }],
    subtotal: prod.price * (1 + (i % 3)), deliveryFee: 2000, total: prod.price * (1 + (i % 3)) + 2000,
    createdAt: now(), paymentMethod: 'mvola', paymentStatus: i % 4 === 3 ? 'paid' : 'pending',
  });
  db.transactions.push({ id: `txn-${i}`, orderId: `order-${i}`, amount: prod.price * (1 + (i % 3)) + 2000, currency: 'MGA', method: 'mvola', status: 'completed', createdAt: now() });
}

db.promotions.push({ id: 'promo-1', title: 'Spring Sale', status: 'active', createdAt: now() });
for (let i = 2; i <= 10; i++) db.promotions.push({ id: `promo-${i}`, title: `Promo ${i}`, status: 'active', createdAt: now() });