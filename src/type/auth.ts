import type { Address } from "./user";
export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "active" | "suspended";
export interface LoginRequest { identifier: string; password: string; remember: boolean; }
export interface AuthUser {
  id?: string; userId?: string; firstName: string; lastName: string; email: string | null;
  phone?: string | null; role: UserRole; status: UserStatus;
  avatarUrl?: string | null; emailVerified: boolean; phoneVerified: boolean;
  createdAt?: string; updatedAt?: string; lastLoginAt?: string | null; addresses?: Address[];
}
export interface AuthRefreshResponse { user?: AuthUser; expiresAt?: string; }
export interface CsrfToken { csrfToken: string; }
export interface RegisterRequest { firstName: string; lastName: string; email: string; password: string; }
export type SellerDocumentType = "identity" | "business_registration" | "tax_document" | "bank_account";
export interface SellerApplicationDocument {
  type: SellerDocumentType;
  /** Firebase Storage object path under seller-kyc/{authenticated-user-id}/. */
  fileUrl: string;
}
export interface RegisterSellerRequest {
  store: {
    name: string; location: string; businessType: "individual" | "company";
    documents: SellerApplicationDocument[]; taxId?: string; registrationNumber?: string;
  };
  comments?: string;
}
export interface RegisterSellerResponse { status: "pending" | "approved" | "rejected" | "not_submitted"; submittedAt?: string; }
