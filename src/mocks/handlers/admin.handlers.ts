import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';
import { db, currentUserId } from '../utils/mock-db';
import { notFound, unauthorized, parsePage, paginate } from '../utils/responses';

const uid = () => currentUserId.value;
const adminOnly = () => {
  const u = db.users.find((x: any) => x.id === uid());
  return u && u.role === 'admin';
};

export const adminHandlers = [
  http.get(`${API_ORIGIN}/categories`, () => HttpResponse.json(db.categories)),
  http.get(`${API_ORIGIN}/categories/:id`, ({ params }) => {
    const c = db.categories.find((x: any) => x.id === params.id);
    if (!c) return notFound();
    return HttpResponse.json(c);
  }),
  http.get(`${API_ORIGIN}/stores/featured`, () => HttpResponse.json({ data: db.stores })),
  http.get(`${API_ORIGIN}/stores`, ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    return HttpResponse.json(paginate(db.stores, page, limit));
  }),
  http.get(`${API_ORIGIN}/stores/:id`, ({ params }) => {
    const s = db.stores.find((x: any) => x.id === params.id);
    if (!s) return notFound();
    return HttpResponse.json(s);
  }),
  http.get(`${API_ORIGIN}/stores/:id/products`, ({ params }) => {
    const items = db.products.filter((p: any) => p.storeId === params.id);
    return HttpResponse.json({ data: items });
  }),
  http.get(`${API_ORIGIN}/stores/:id/reviews`, () => HttpResponse.json({ data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } })),

  http.get(`${API_ORIGIN}/admin/dashboard`, () => HttpResponse.json({
    metrics: { totalUsers: db.users.length, totalStores: db.stores.length, totalProducts: db.products.length, totalOrders: db.orders.length, revenue: 7000 },
    revenueSeries: [{ date: new Date().toISOString(), revenue: 7000 }],
  })),
  http.get(`${API_ORIGIN}/admin/top-sellers`, () => HttpResponse.json({ data: db.stores.map((s: any) => ({ id: s.id, name: s.name, revenue: 7000 })) })),

  http.get(`${API_ORIGIN}/admin/users`, ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    const search = url.searchParams.get('search');
    const role = url.searchParams.get('role');
    const status = url.searchParams.get('status');
    let items = [...db.users];
    if (search) items = items.filter((u: any) => (u.firstName + ' ' + u.lastName + ' ' + u.email).toLowerCase().includes(search.toLowerCase()));
    if (role) items = items.filter((u: any) => u.role === role);
    if (status) items = items.filter((u: any) => u.status === status);
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const data = items.slice((page - 1) * limit, page * limit).map(({ password, ...r }: any) => r);
    return HttpResponse.json({ data, meta: { page, limit, total, totalPages }, counts: { all: db.users.length, buyer: db.users.filter((u: any) => u.role === 'buyer').length, seller: db.users.filter((u: any) => u.role === 'seller').length, admin: db.users.filter((u: any) => u.role === 'admin').length } });
  }),
  http.get(`${API_ORIGIN}/admin/users/:id`, ({ params }) => {
    const u = db.users.find((x: any) => x.id === params.id);
    if (!u) return notFound();
    const { password, ...safe } = u;
    return HttpResponse.json(safe);
  }),
  http.patch(`${API_ORIGIN}/admin/users/:id/status`, async ({ params, request }) => {
    const body = (await request.json()) as any;
    const u = db.users.find((x: any) => x.id === params.id);
    if (!u) return notFound();
    if (body.status) u.status = body.status;
    const { password, ...safe } = u;
    return HttpResponse.json(safe);
  }),

  http.get(`${API_ORIGIN}/admin/stores`, ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    const total = db.stores.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const data = db.stores.slice((page - 1) * limit, page * limit);
    return HttpResponse.json({ data, meta: { page, limit, total, totalPages } });
  }),
  http.get(`${API_ORIGIN}/admin/stores/:id`, ({ params }) => {
    const s = db.stores.find((x: any) => x.id === params.id);
    if (!s) return notFound();
    return HttpResponse.json(s);
  }),
  http.get(`${API_ORIGIN}/admin/stores/:id/orders`, ({ params, request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    const items = db.orders.filter((o: any) => true);
    return HttpResponse.json(paginate(items, page, limit));
  }),

  http.get(`${API_ORIGIN}/admin/products`, ({ request }) => {
    const url = new URL(request.url);
    const params = Object.fromEntries(url.searchParams.entries());
    const { page, limit } = parsePage(url);
    let items = [...db.products];
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const data = items.slice((page - 1) * limit, page * limit);
    return HttpResponse.json({ data, meta: { page, limit, total, totalPages } });
  }),
  http.patch(`${API_ORIGIN}/admin/products/:id/status`, async ({ params, request }) => {
    const body = (await request.json()) as any;
    const p = db.products.find((x: any) => x.id === params.id);
    if (!p) return notFound();
    if (body.status) p.status = body.status;
    return HttpResponse.json(p);
  }),

  http.get(`${API_ORIGIN}/admin/orders`, ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    return HttpResponse.json(paginate(db.orders, page, limit));
  }),
  http.get(`${API_ORIGIN}/admin/orders/:id`, ({ params }) => {
    const o = db.orders.find((x: any) => x.id === params.id);
    if (!o) return notFound();
    return HttpResponse.json(o);
  }),

  http.get(`${API_ORIGIN}/admin/payments/transactions`, ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    return HttpResponse.json(paginate(db.transactions, page, limit));
  }),
  http.get(`${API_ORIGIN}/admin/payments/summary`, () => HttpResponse.json({ total: 7000, count: 1 })),
  http.post(`${API_ORIGIN}/admin/payments/transactions/:id/refund`, ({ params }) => {
    const t = db.transactions.find((x: any) => x.id === params.id);
    if (t) t.status = 'refunded';
    return HttpResponse.json(t);
  }),

  http.get(`${API_ORIGIN}/admin/promotions`, ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = parsePage(url);
    return HttpResponse.json(paginate(db.promotions, page, limit));
  }),
  http.delete(`${API_ORIGIN}/admin/promotions/:id`, ({ params }) => {
    db.promotions = db.promotions.filter((x: any) => x.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_ORIGIN}/admin/reports`, ({ request }) => {
    const url = new URL(request.url);
    return HttpResponse.json({ period: url.searchParams.get('period') || 'month', revenue: 7000, orders: 1 });
  }),

  http.get(`${API_ORIGIN}/admin/top-sellers`, () => HttpResponse.json({ data: db.stores.map((s: any) => ({ id: s.id, name: s.name })) })),
];
