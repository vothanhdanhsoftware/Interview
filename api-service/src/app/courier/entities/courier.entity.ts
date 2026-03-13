import { BaseEntity } from '../../common/entities';
import { Courier } from '@prisma/client';

export class CourierEntity extends BaseEntity {
  userId: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  citizenIdNumber: string | null;
  driverLicenseNumber: string | null;
  status: string | null;
  vehicleType: string;
  currentLocation: string | null;
  approvalStatus: string;
  approvedAt: Date | null;
  rejectedAt: Date | null;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date | null;

  constructor(partial: Partial<Courier>) {
    super(partial);
    Object.assign(this, partial);
  }
}
