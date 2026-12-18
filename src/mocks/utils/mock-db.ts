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

function now() { return new Date().toISOString(); }

// seed
const admin: any = { id: 'admin-1', firstName: 'Admin', lastName: 'User', email: 'admin@example.test', phone: null, role: 'admin', status: 'active', avatarUrl: null, emailVerified: true, phoneVerified: false, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' };
const buyer: any = { id: 'buyer-1', firstName: 'Ada', lastName: 'Buyer', email: 'buyer@example.test', phone: '+261340000000', role: 'buyer', status: 'active', avatarUrl: null, emailVerified: true, phoneVerified: true, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' };
const seller: any = { id: 'seller-1', firstName: 'Solo', lastName: 'Seller', email: 'seller@example.test', phone: '+261341111111', role: 'seller', status: 'active', avatarUrl: null, emailVerified: true, phoneVerified: true, createdAt: now(), updatedAt: now(), lastLoginAt: now(), password: 'password' };
db.users.push(admin, buyer, seller);

const store: any = { id: 'store-1', name: 'Madagascar Crafts', slug: 'madagascar-crafts', logoUrl: '', coverUrl: '', verified: true, rating: 4.7, reviewsCount: 120, productsCount: 2, location: 'Antananarivo', joinedYear: '2024', followersCount: 50, description: 'Handmade crafts.', isOpen: true, sellerId: 'seller-1' };
db.stores.push(store);

const cat1: any = { id: 'cat-1', name: 'Crafts', count: 2 };
const cat2: any = { id: 'cat-2', name: 'Food', count: 1 };
db.categories.push(cat1, cat2);

const p1: any = { id: 'product-1', name: 'Wicker Basket', brand: 'Nova', price: 2500, rating: 4.5, reviewsCount: 10, storeId: 'store-1', storeName: 'Madagascar Crafts', categoryId: 'cat-1', categoryName: 'Crafts', images: [], stock: 20, tags: ['craft'], description: 'A basket.', specs: {}, variants: [], status: 'active' };
const p2: any = { id: 'product-2', name: 'Vanilla Pods', brand: 'Nova', price: 15000, rating: 4.8, reviewsCount: 5, storeId: 'store-1', storeName: 'Madagascar Crafts', categoryId: 'cat-2', categoryName: 'Food', images: [], stock: 50, tags: ['vanilla'], description: 'Vanilla.', specs: {}, variants: [], status: 'active' };
db.products.push(p1, p2);

const order: any = { id: 'order-1', status: 'pending', buyerId: 'buyer-1', sellers: [{ id: 'seller-1' }], items: [{ productId: 'product-1', productName: 'Wicker Basket', image: '', price: 2500, qty: 2, sellerName: 'Madagascar Crafts' }], subtotal: 5000, deliveryFee: 2000, total: 7000, createdAt: new Date().toISOString(), paymentMethod: 'mvola', paymentStatus: 'pending' };
db.orders.push(order);

db.transactions.push({ id: 'txn-1', orderId: 'order-1', amount: 7000, currency: 'MGA', method: 'mvola', status: 'completed', createdAt: new Date().toISOString() });
db.promotions.push({ id: 'promo-1', title: 'Spring Sale', status: 'active', createdAt: new Date().toISOString() });
