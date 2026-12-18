import { api } from "./axios";

export interface PlatformSettings {
  platformName: string;
  commissionRate: number;
  defaultDeliveryFee: number;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  allowNewSellerApplications: boolean;
  requireProductModeration: boolean;
  requireSellerApproval: boolean;
  defaultLanguage: string;
  timezone: string;
}

export const defaultPlatformSettings: PlatformSettings = {
  platformName: "NovaMarket",
  commissionRate: 10,
  defaultDeliveryFee: 0,
  maintenanceMode: false,
  allowNewRegistrations: true,
  allowNewSellerApplications: true,
  requireProductModeration: true,
  requireSellerApproval: true,
  defaultLanguage: "fr",
  timezone: "Indian/Antananarivo",
};

/** Returns null when the platform settings are not configured yet (HTTP 404). */
export const getPlatformSettings = async (): Promise<PlatformSettings | null> => {
  try {
    const response = await api.get<PlatformSettings | { data?: PlatformSettings }>(
      "/admin/platform-settings",
    );
    const payload = response.data;
    if (payload && typeof payload === "object" && "data" in payload && payload.data) {
      return payload.data;
    }
    return payload as PlatformSettings;
  } catch (error) {
    const status = (error as { response?: { status?: number } })?.response?.status;
    if (status === 404) return null;
    throw error;
  }
};

export const updatePlatformSettings = async (
  payload: PlatformSettings,
): Promise<PlatformSettings> => {
  const response = await api.patch<PlatformSettings | { data?: PlatformSettings }>(
    "/admin/platform-settings",
    payload,
  );
  const data = response.data;
  if (data && typeof data === "object" && "data" in data && data.data) {
    return data.data;
  }
  return data as PlatformSettings;
};
