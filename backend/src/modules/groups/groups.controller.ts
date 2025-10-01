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
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole, GroupType, GroupStatus } from '@prisma/client';

@ApiTags('groups')
@Controller({ path: 'groups', version: '1' })
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.FIELD_AGENT)
  @ApiOperation({ summary: 'Create a new group' })
  @ApiResponse({
    status: 201,
    description: 'Group created successfully',
  })
  @ApiResponse({ status: 409, description: 'Group already exists' })
  async create(
    @Body() createGroupDto: CreateGroupDto,
    @CurrentUser() user: any,
  ) {
    return this.groupsService.create(createGroupDto, user.branchId);
  }

  @Get()
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get all groups with pagination and filtering' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'type', required: false, enum: GroupType })
  @ApiQuery({ name: 'status', required: false, enum: GroupStatus })
  @ApiQuery({ name: 'search', required: false, description: 'Search by name or group number' })
  @ApiResponse({
    status: 200,
    description: 'List of groups',
    schema: {
      example: {
        data: [
          {
            id: '123e4567-e89b-12d3-a456-426614174000',
            groupNumber: 'GRP-202401-0001',
            name: 'Kampala Women Savings Group',
            type: 'SAVINGS',
            status: 'ACTIVE',
            memberCount: 15,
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
    @Query('type') type?: GroupType,
    @Query('status') status?: GroupStatus,
    @Query('search') search?: string,
    @CurrentUser() user?: any,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const limitNum = limit ? parseInt(limit, 10) : 10;
    const skip = (pageNum - 1) * limitNum;

    // Branch admins and below can only see groups from their branch
    const branchId =
      user.role === UserRole.SUPERADMIN ? undefined : user.branchId;

    return this.groupsService.findAll({
      skip,
      take: limitNum,
      branchId,
      type,
      status,
      search,
    });
  }

  @Get('statistics')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Get group statistics' })
  @ApiResponse({
    status: 200,
    description: 'Group statistics',
    schema: {
      example: {
        total: 50,
        active: 45,
        inactive: 3,
        dissolved: 2,
        byType: {
          SAVINGS: 30,
          CREDIT: 15,
          MIXED: 5,
        },
        totalMembers: 750,
        averageMembersPerGroup: 15,
      },
    },
  })
  async getStatistics(@CurrentUser() user: any) {
    const branchId =
      user.role === UserRole.SUPERADMIN ? undefined : user.branchId;
    return this.groupsService.getStatistics(branchId);
  }

  @Get(':id')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get group by ID' })
  @ApiResponse({
    status: 200,
    description: 'Group details',
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.groupsService.findOne(id);
  }

  @Get('number/:groupNumber')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get group by group number' })
  @ApiResponse({
    status: 200,
    description: 'Group details',
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  async findByGroupNumber(@Param('groupNumber') groupNumber: string) {
    return this.groupsService.findByGroupNumber(groupNumber);
  }

  @Get(':id/members')
  @Roles(
    UserRole.SUPERADMIN,
    UserRole.BRANCH_ADMIN,
    UserRole.TELLER,
    UserRole.FIELD_AGENT,
  )
  @ApiOperation({ summary: 'Get group members' })
  @ApiResponse({
    status: 200,
    description: 'List of group members',
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  async getMembers(@Param('id', ParseUUIDPipe) id: string) {
    return this.groupsService.getMembers(id);
  }

  @Post(':id/members/:memberId')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.FIELD_AGENT)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add member to group' })
  @ApiResponse({
    status: 200,
    description: 'Member added to group successfully',
  })
  @ApiResponse({ status: 404, description: 'Group or member not found' })
  @ApiResponse({ status: 409, description: 'Member already in group' })
  async addMember(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Body('role') role?: string,
  ) {
    return this.groupsService.addMember(id, memberId, role);
  }

  @Delete(':id/members/:memberId')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.FIELD_AGENT)
  @ApiOperation({ summary: 'Remove member from group' })
  @ApiResponse({
    status: 200,
    description: 'Member removed from group successfully',
  })
  @ApiResponse({ status: 404, description: 'Group or member not found' })
  async removeMember(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
  ) {
    return this.groupsService.removeMember(id, memberId);
  }

  @Patch(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN, UserRole.FIELD_AGENT)
  @ApiOperation({ summary: 'Update group details' })
  @ApiResponse({
    status: 200,
    description: 'Group updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  @ApiResponse({ status: 409, description: 'Conflict with existing group' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateGroupDto: UpdateGroupDto,
  ) {
    return this.groupsService.update(id, updateGroupDto);
  }

  @Patch(':id/status')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Update group status' })
  @ApiResponse({
    status: 200,
    description: 'Group status updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: GroupStatus,
  ) {
    return this.groupsService.updateStatus(id, status);
  }

  @Delete(':id')
  @Roles(UserRole.SUPERADMIN, UserRole.BRANCH_ADMIN)
  @ApiOperation({ summary: 'Delete group (soft delete)' })
  @ApiResponse({
    status: 200,
    description: 'Group deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Group not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.groupsService.remove(id);
  }
}