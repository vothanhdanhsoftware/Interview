import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { CourierService } from './courier.service';
import { CreateCourierDto } from './dto/create-courier.dto';
import { UpdateCourierDto } from './dto/update-courier.dto';
import { RequestOtpDto, VerifyOtpDto } from '../otp/dto/otp.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CourierQueryDto } from './dto/courier-query.dto';
import { Permissions } from '../common/decorators/permissions.decorator';

@Controller('couriers')
export class CourierController {
  constructor(private readonly courierService: CourierService) {}

  @Post('otp/request')
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.courierService.requestOtp(dto);
  }

  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.courierService.verifyOtp(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('register')
  create(@Request() req, @Body() createCourierDto: CreateCourierDto) {
    return this.courierService.create(req.user.userId, createCourierDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Permissions('system:manage_users')
  findAll(@Query() query: CourierQueryDto) {
    return this.courierService.findAll(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  @Permissions('courier:read')
  findOne(@Param('id') id: number) {
    return this.courierService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @Permissions('courier:update')
  update(@Param('id') id: string, @Body() updateCourierDto: UpdateCourierDto) {
    return this.courierService.update(+id, updateCourierDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @Permissions('courier:delete')
  remove(@Param('id') id: string) {
    return this.courierService.remove(+id);
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard)
  @Permissions('courier:approve')
  approve(@Param('id') id: string, @Request() req) {
    return this.courierService.approveCourier(+id, req.user.userId);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard)
  @Permissions('courier:reject')
  reject(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Request() req
  ) {
    return this.courierService.rejectCourier(+id, req.user.userId, reason);
  }
}
