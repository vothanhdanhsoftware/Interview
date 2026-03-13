import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateCourierDto } from './dto/create-courier.dto';
import { UpdateCourierDto } from './dto/update-courier.dto';
import { OtpService } from '../otp/otp.service';
import { RequestOtpDto, VerifyOtpDto } from '../otp/dto/otp.dto';
import {
  COURIER_OPERATIONAL_STATUS,
  COURIER_REGISTRATION_OTP,
  COURIER_STATUS,
} from '../common/constants/courier.constant';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import {
  AUTH_MESSAGES,
  COURIER_MESSAGES,
} from '../common/constants/messages.constant';
import { CourierEntity } from './entities/courier.entity';
import { CourierListResponse, CourierQueryDto } from './dto/courier-query.dto';
import { CourierQueryBuilder } from './builders/courier-query.builder';

@Injectable()
export class CourierService {
  constructor(
    private prisma: PrismaService,
    private otpService: OtpService,
    private jwtService: JwtService
  ) {}

  async requestOtp(dto: RequestOtpDto) {
    return this.otpService.requestOtp(dto);
  }

  async verifyOtp(dto: VerifyOtpDto) {
    return this.otpService.verifyOtp(dto, COURIER_REGISTRATION_OTP);
  }

  async create(userId: number, dto: CreateCourierDto): Promise<CourierEntity> {
    let payload;
    try {
      payload = this.jwtService.verify(dto.verificationToken);
    } catch (e) {
      throw new UnauthorizedException(
        AUTH_MESSAGES.INVALID_OR_EXPIRED_VERIFICATION_TOKEN
      );
    }

    if (payload.type !== COURIER_REGISTRATION_OTP) {
      throw new UnauthorizedException(AUTH_MESSAGES.INVALID_TOKEN_TYPE);
    }

    if (payload.phone !== dto.phone) {
      throw new BadRequestException(AUTH_MESSAGES.PHONE_NUMBER_MISMATCH);
    }

    const courier = await this.prisma.courier.create({
      data: {
        userId: userId,
        name: dto.name,
        vehicleType: dto.vehicleType,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        citizenIdNumber: dto.citizenIdNumber,
        driverLicenseNumber: dto.driverLicenseNumber,
        status: COURIER_OPERATIONAL_STATUS.INACTIVE,
        approvalStatus: COURIER_STATUS.PENDING,
      },
    });

    return new CourierEntity(courier);
  }

  async findAll(
    query: CourierQueryDto
  ): Promise<CourierListResponse<CourierEntity>> {
    const take = query.limit ?? 10;
    const skip = query.skip;

    const where = new CourierQueryBuilder()
      .withApprovalStatus(query.approvalStatus)
      .withSearch(query.search)
      .withDateRange(query.startDate, query.endDate)
      .build();

    const [items, total] = await this.prisma.$transaction([
      this.prisma.courier.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.courier.count({ where }),
    ]);

    const response: CourierListResponse<CourierEntity> = {
      data: items.map((c) => new CourierEntity(c)),
      total,
      page: query.page ?? 1,
      limit: take,
    };

    return response;
  }

  async findOne(courierId: number) {
    const courier = await this.prisma.courier.findUnique({
      where: { id: courierId },
    });
    if (!courier) {
      throw new BadRequestException(COURIER_MESSAGES.NOT_FOUND);
    }
    return courier;
  }

  async update(courierId: number, updateCourierDto: UpdateCourierDto) {
    await this.findOne(courierId);

    const existing = await this.prisma.courier.findFirst({
      where: {
        id: { not: courierId },
        OR: [
          updateCourierDto.email
            ? { email: updateCourierDto.email }
            : undefined,
          updateCourierDto.phone
            ? { phone: updateCourierDto.phone }
            : undefined,
          updateCourierDto.citizenIdNumber
            ? { citizenIdNumber: updateCourierDto.citizenIdNumber }
            : undefined,
          updateCourierDto.driverLicenseNumber
            ? { driverLicenseNumber: updateCourierDto.driverLicenseNumber }
            : undefined,
        ].filter(Boolean),
      },
    });

    if (existing) {
      if (existing.email === updateCourierDto.email) {
        throw new BadRequestException(COURIER_MESSAGES.EMAIL_EXISTS);
      }
      if (existing.phone === updateCourierDto.phone) {
        throw new BadRequestException(COURIER_MESSAGES.PHONE_EXISTS);
      }
      if (existing.citizenIdNumber === updateCourierDto.citizenIdNumber) {
        throw new BadRequestException(COURIER_MESSAGES.CITIZEN_ID_EXISTS);
      }
      if (
        existing.driverLicenseNumber === updateCourierDto.driverLicenseNumber
      ) {
        throw new BadRequestException(COURIER_MESSAGES.DRIVER_LICENSE_EXISTS);
      }
    }

    return this.prisma.courier.update({
      where: { id: courierId },
      data: updateCourierDto,
    });
  }

  async remove(courierId: number) {
    await this.findOne(courierId);
    return this.prisma.courier.delete({ where: { id: courierId } });
  }

  async approveCourier(courierId: number, adminId: number) {
    const courier = await this.findOne(courierId);

    if (courier.approvalStatus !== COURIER_STATUS.PENDING) {
      throw new BadRequestException(COURIER_MESSAGES.NOT_IN_PENDING_STATUS);
    }

    const updated = await this.prisma.courier.update({
      where: { id: courierId },
      data: {
        status: COURIER_OPERATIONAL_STATUS.ACTIVE,
        approvalStatus: COURIER_STATUS.APPROVED,
        approvedBy: adminId,
        approvedAt: new Date(),
      },
    });

    return new CourierEntity(updated);
  }

  async rejectCourier(courierId: number, adminId: number, reason: string) {
    const courier = await this.findOne(courierId);

    if (courier.approvalStatus !== COURIER_STATUS.PENDING) {
      throw new BadRequestException(COURIER_MESSAGES.NOT_IN_PENDING_STATUS);
    }

    if (!reason) {
      throw new BadRequestException(COURIER_MESSAGES.REJECTION_REASON_REQUIRED);
    }

    const updated = await this.prisma.courier.update({
      where: { id: courierId },
      data: {
        approvalStatus: COURIER_STATUS.REJECTED,
        rejectedBy: adminId,
        rejectedAt: new Date(),
        rejectionReason: reason,
      },
    });

    return new CourierEntity(updated);
  }
}
