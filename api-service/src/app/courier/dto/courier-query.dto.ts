import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { COURIER_OPERATIONAL_STATUS, COURIER_STATUS } from '../../common/constants/courier.constant';

export class CourierQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(COURIER_OPERATIONAL_STATUS)
  status?: COURIER_OPERATIONAL_STATUS;

  @IsOptional()
  @IsEnum(COURIER_STATUS)
  approvalStatus?: COURIER_STATUS;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}

export interface CourierListResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
