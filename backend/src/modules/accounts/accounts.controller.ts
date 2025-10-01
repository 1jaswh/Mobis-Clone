import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, AccountType, AccountStatus } from '@prisma/client';

@ApiTags('accounts')
@Controller({ path: 'accounts', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.TELLER)
  @ApiOperation({ summary: 'Create a new account' })
  @ApiResponse({
    status: 201,
    description: 'Account created successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  async create(
    @Body() createAccountDto: CreateAccountDto,
    @CurrentUser() user: any,
  ) {
    return this.accountsService.create(createAccountDto, user.branchId);
  }

  @Get()
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get all accounts with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'memberId', required: false })
  @ApiQuery({ name: 'groupId', required: false })
  @ApiQuery({ name: 'accountType', required: false, enum: AccountType })
  @ApiQuery({ name: 'status', required: false, enum: AccountStatus })
  @ApiQuery({ name: 'search', required: false, description: 'Search by account number' })
  @ApiResponse({
    status: 200,
    description: 'List of accounts',
  })
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('memberId') memberId?: string,
    @Query('groupId') groupId?: string,
    @Query('accountType') accountType?: AccountType,
    @Query('status') status?: AccountStatus,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const skip = (pageNum - 1) * limitNum;

    const branchId =
      user.role === UserRole.SUPERADMIN ? undefined : user.branchId;

    return this.accountsService.findAll({
      skip,
      take: limitNum,
      branchId,
      memberId,
      groupId,
      accountType,
      status,
      search,
    });
  }

  @Get('statistics')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Get account statistics' })
  @ApiResponse({
    status: 200,
    description: 'Account statistics',
  })
  async getStatistics(@CurrentUser() user: any) {
    const branchId =
      user.role === UserRole.SUPERADMIN ? undefined : user.branchId;
    return this.accountsService.getStatistics(branchId);
  }

  @Get(':id')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiResponse({
    status: 200,
    description: 'Account details',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.accountsService.findOne(id);
  }

  @Get('number/:accountNumber')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get account by account number' })
  @ApiResponse({
    status: 200,
    description: 'Account details',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async findByAccountNumber(@Param('accountNumber') accountNumber: string) {
    return this.accountsService.findByAccountNumber(accountNumber);
  }

  @Get(':id/balance')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
    UserRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get account balance' })
  @ApiResponse({
    status: 200,
    description: 'Account balance',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async getBalance(@Param('id', ParseUUIDPipe) id: string) {
    return this.accountsService.getBalance(id);
  }

  @Get(':id/statement')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
    UserRole.MEMBER,
  )
  @ApiOperation({ summary: 'Get account statement' })
  @ApiQuery({ name: 'startDate', required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'limit', required: false, example: 100 })
  @ApiResponse({
    status: 200,
    description: 'Account statement',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async getStatement(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('limit') limit?: string,
  ) {
    return this.accountsService.getStatement(
      id,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
      limit ? parseInt(limit, 10) : 100,
    );
  }

  @Patch(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.TELLER)
  @ApiOperation({ summary: 'Update account details' })
  @ApiResponse({
    status: 200,
    description: 'Account updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAccountDto: UpdateAccountDto,
  ) {
    return this.accountsService.update(id, updateAccountDto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Update account status' })
  @ApiResponse({
    status: 200,
    description: 'Account status updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  @ApiResponse({ status: 400, description: 'Cannot close account with non-zero balance' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: AccountStatus,
  ) {
    return this.accountsService.updateStatus(id, status);
  }
}