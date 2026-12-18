import { API_ORIGIN } from '../utils/api';
import { http, HttpResponse } from 'msw';

const settings: any = {
  platformName: 'NovaMarket', commissionRate: 10, defaultDeliveryFee: 0, maintenanceMode: false,
  allowNewRegistrations: true, allowNewSellerApplications: true, requireProductModeration: true,
  requireSellerApproval: true, defaultLanguage: 'fr', timezone: 'Indian/Antananarivo',
};

export const platformHandlers = [
  http.get(`${API_ORIGIN}/admin/platform-settings`, () => HttpResponse.json(settings)),
  http.patch(`${API_ORIGIN}/admin/platform-settings`, async ({ request }) => {
    const body = (await request.json()) as any;
    Object.assign(settings, body);
    return HttpResponse.json(settings);
  }),
];
