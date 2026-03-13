import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateCourierDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  vehicleType?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  citizenIdNumber?: string;

  @IsOptional()
  @IsString()
  driverLicenseNumber?: string;
}
