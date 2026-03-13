import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCourierDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  vehicleType: string;

  @IsNotEmpty()
  @IsString()
  phone: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsNotEmpty()
  @IsString()
  address: string;

  @IsNotEmpty()
  @IsString()
  citizenIdNumber: string;

  @IsNotEmpty()
  @IsString()
  driverLicenseNumber: string;

  @IsNotEmpty()
  @IsString()
  verificationToken: string;
}
