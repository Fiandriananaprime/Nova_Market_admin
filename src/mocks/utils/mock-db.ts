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

for (let i = 1; i <= 50; i++) {
  db.users.push({ id: `buyer-${i}`, firstName: `Buyer${i}`, lastName: 'User', email: `buyer${i}@example.test`, phone: `+26134000${String(i).padStart(4, '0')}`, role: 'buyer', status: 'active', avatarUrl: AVATAR(`Buyer${i} User`), emailVerified: true, phoneVerified: true, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' });
  db.users.push({ id: `seller-${i}`, firstName: `Seller${i}`, lastName: 'User', email: `seller${i}@example.test`, phone: `+2613411${String(i).padStart(5, '0')}`, role: 'seller', status: 'active', avatarUrl: AVATAR(`Seller${i} User`), emailVerified: true, phoneVerified: true, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' });
}

const cats = ['Crafts', 'Food', 'Textiles', 'Jewelry', 'Woodwork', 'Baskets', 'Spices', 'Art', 'Music', 'Clothing'];
cats.forEach((name, idx) => db.categories.push({ id: `cat-${idx + 1}`, name, count: 10 }));

for (let i = 1; i <= 50; i++) {
  db.stores.push({
    id: `store-${i}`, name: `Store ${i}`, slug: `store-${i}`,
    logoUrl: IMG(`store-logo-${i}`, 200, 200), coverUrl: IMG(`store-cover-${i}`, 800, 300),
    verified: i % 3 === 0, rating: 3.5 + (i % 15) / 10, reviewsCount: 10 + i * 3,
    productsCount: 2, location: i % 2 === 0 ? 'Antananarivo' : 'Toamasina',
    joinedYear: '2024', followersCount: i * 5, description: `Handmade goods from store ${i}.`,
    isOpen: true, sellerId: `seller-${i}`,
  });
}

let pid = 1;
for (let s = 1; s <= 50; s++) {
  for (let k = 0; k < 2; k++) {
    const catIdx = (pid - 1) % cats.length;
    db.products.push({
      id: `product-${pid}`, name: `Product ${pid}`, brand: 'Nova', price: 1000 + (pid % 20) * 500,
      rating: 3.5 + (pid % 10) / 10, reviewsCount: 1 + (pid % 30),
      storeId: `store-${s}`, storeName: `Store ${s}`, categoryId: `cat-${catIdx + 1}`, categoryName: cats[catIdx],
      images: [IMG(`product-${pid}`, 400, 300), IMG(`product-${pid}-2`, 400, 300)],
      stock: 5 + (pid % 50), tags: [cats[catIdx].toLowerCase(), 'mock'],
      description: `Description for product ${pid}.`, specs: { Weight: `${100 + pid}g` }, variants: [],
      status: 'active',
    });
    pid++;
  }
}

for (let i = 1; i <= 50; i++) {
  const prod = db.products[(i - 1) % db.products.length];
  db.orders.push({
    id: `order-${i}`, status: ['pending', 'confirmed', 'shipped', 'delivered'][i % 4],
    buyerId: `buyer-${i}`, sellers: [{ id: `seller-${i}` }],
    items: [{ productId: prod.id, productName: prod.name, image: prod.images[0], price: prod.price, qty: 1 + (i % 3), sellerName: prod.storeName }],
    subtotal: prod.price * (1 + (i % 3)), deliveryFee: 2000, total: prod.price * (1 + (i % 3)) + 2000,
    createdAt: now(), paymentMethod: 'mvola', paymentStatus: i % 4 === 3 ? 'paid' : 'pending',
  });
  db.transactions.push({ id: `txn-${i}`, orderId: `order-${i}`, amount: prod.price * (1 + (i % 3)) + 2000, currency: 'MGA', method: 'mvola', status: 'completed', createdAt: now() });
}

db.promotions.push({ id: 'promo-1', title: 'Spring Sale', status: 'active', createdAt: now() });
for (let i = 2; i <= 5; i++) db.promotions.push({ id: `promo-${i}`, title: `Promo ${i}`, status: 'active', createdAt: now() });
