import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, MemberStatus } from '@prisma/client';

@ApiTags('members')
@Controller({ path: 'members', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Post()
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.TELLER)
  @ApiOperation({ summary: 'Create a new member' })
  @ApiResponse({
    status: 201,
    description: 'Member created successfully',
  })
  @ApiResponse({ status: 409, description: 'Member already exists' })
  async create(
    @Body() createMemberDto: CreateMemberDto,
    @CurrentUser() user: any,
  ) {
    return this.membersService.create(createMemberDto, user.branchId);
  }

  @Get()
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get all members with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'status', required: false, enum: MemberStatus })
  @ApiQuery({ name: 'search', required: false, description: 'Search by name, member number, national ID, or phone' })
  @ApiResponse({
    status: 200,
    description: 'List of members',
    schema: {
      example: {
        data: [
          {
            id: '123e4567-e89b-12d3-a456-426614174000',
            memberNumber: 'KLA-202401-0001',
            firstName: 'John',
            lastName: 'Doe',
            phone: '+256700123456',
            status: 'ACTIVE',
          },
        ],
        meta: {
          total: 100,
          page: 1,
          limit: 10,
          totalPages: 10,
        },
      },
    },
  })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: MemberStatus,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const skip = (pageNum - 1) * limitNum;

    // Branch admins and below can only see members from their branch
    const branchId =
      user.role === UserRole.SUPERADMIN ? undefined : user.branchId;

    return this.membersService.findAll({
      skip,
      take: limitNum,
      branchId,
      status,
      search,
    });
  }

  @Get('statistics')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Get member statistics' })
  @ApiResponse({
    status: 200,
    description: 'Member statistics',
    schema: {
      example: {
        total: 1000,
        active: 950,
        inactive: 30,
        suspended: 20,
        kycVerified: 900,
        withAccounts: 850,
        withLoans: 400,
        kycVerificationRate: 90,
      },
    },
  })
  async getStatistics(@CurrentUser() user: any) {
    const branchId =
      user.role === UserRole.SUPERADMIN ? undefined : user.branchId;
    return this.membersService.getStatistics(branchId);
  }

  @Get(':id')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get member by ID' })
  @ApiResponse({
    status: 200,
    description: 'Member details',
  })
  @ApiResponse({ status: 404, description: 'Member not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.membersService.findOne(id);
  }

  @Get('number/:memberNumber')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get member by member number' })
  @ApiResponse({
    status: 200,
    description: 'Member details',
  })
  @ApiResponse({ status: 404, description: 'Member not found' })
  async findByMemberNumber(@Param('memberNumber') memberNumber: string) {
    return this.membersService.findByMemberNumber(memberNumber);
  }

  @Patch(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.TELLER)
  @ApiOperation({ summary: 'Update member details' })
  @ApiResponse({
    status: 200,
    description: 'Member updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Member not found' })
  @ApiResponse({ status: 409, description: 'Conflict with existing member' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateMemberDto: UpdateMemberDto,
  ) {
    return this.membersService.update(id, updateMemberDto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Update member status' })
  @ApiResponse({
    status: 200,
    description: 'Member status updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Member not found' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: MemberStatus,
  ) {
    return this.membersService.updateStatus(id, status);
  }

  @Post(':id/verify-kyc')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.TELLER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify member KYC' })
  @ApiResponse({
    status: 200,
    description: 'KYC verified successfully',
  })
  @ApiResponse({ status: 404, description: 'Member not found' })
  async verifyKyc(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
  ) {
    return this.membersService.verifyKyc(id, user.id);
  }

  @Delete(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Delete member (soft delete)' })
  @ApiResponse({
    status: 200,
    description: 'Member deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Member not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.membersService.remove(id);
  }
}