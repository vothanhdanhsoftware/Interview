export interface CreateCourierRequest {
  name: string;
  phone: string;
  verificationToken: string;

  vehicleType: string;

  address: string;
  citizenIdNumber: string;
  driverLicenseNumber: string;

  email?: string;
}

export interface CourierResponse {
  id: number;
  userId: number;

  name: string | null;
  phone: string | null;
  email: string | null;

  address: string | null;
  citizenIdNumber: string | null;
  driverLicenseNumber: string | null;

  status: string | null;
  vehicleType: string | null;
  currentLocation?: string | null;

  approvalStatus: CourierApprovalStatus;

  approvedAt?: string | Date | null;
  rejectedAt?: string | Date | null;
  rejectionReason?: string | null;

  createdAt: string | Date;
  updatedAt?: string | Date | null;
}

export enum CourierApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
};
export type CourierOperationalStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'LOCKED';

export interface CourierListResponse {
  data: CourierResponse[];
  total: number;
  page: number;
  limit: number;
}

export interface CourierQueryParams {
  page?: number;
  limit?: number;
  include?: string;
  approvalStatus?: CourierApprovalStatus;
  startDate?: string;
  endDate?: string;
}
