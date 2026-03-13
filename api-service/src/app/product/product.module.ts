import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { PrismaService } from '../prisma.service';
import { MerchantModule } from '../merchant/merchant.module';

@Module({
  controllers: [ProductController],
  providers: [ProductService, PrismaService],
  imports: [MerchantModule],
})
export class ProductModule {}
