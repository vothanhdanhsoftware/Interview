import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../common/entities/base.entity';
import { Decimal } from '@prisma/client/runtime/client';

export class ProductEntity extends BaseEntity {
  externalId: string;
  name: unknown; // Prisma Json type (LocalizedString)
  description: unknown | null; // Prisma Json type (LocalizedString)
  price: Decimal;
  sku: string;
  stock: number;
  sectionId: number | null;
  isActive: boolean;
  metadata: unknown | null; // Prisma Json type
  createdAt: Date;

  averageRating: number;
  totalReviews: number;

  // Real ID excluded from responses
  @Exclude()
  override id: number;

  @Exclude()
  merchantId: number | null;

  @Exclude()
  updatedAt: Date | null;

  @Exclude()
  deletedAt: Date | null;

  constructor(partial: Partial<ProductEntity>) {
    super(partial);
    Object.assign(this, partial);
  }
}
