import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { GroupStatus, GroupType } from '@prisma/client';

@Injectable()
export class GroupsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createGroupDto: CreateGroupDto, branchId: string) {
    // Check if group with same name already exists in the branch
    const existingGroup = await this.prisma.group.findFirst({
      where: {
        name: createGroupDto.name,
        branchId,
      },
    });

    if (existingGroup) {
      throw new ConflictException(
        'Group with this name already exists in this branch',
      );
    }

    // Generate group number
    const groupNumber = await this.generateGroupNumber(branchId);

    // Create group
    const group = await this.prisma.group.create({
      data: {
        ...createGroupDto,
        groupNumber,
        branchId,
        status: GroupStatus.ACTIVE,
      },
      include: {
        branch: true,
        _count: {
          select: {
            members: true,
            accounts: true,
            loans: true,
          },
        },
      },
    });

    return group;
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    branchId?: string;
    type?: GroupType;
    status?: GroupStatus;
    search?: string;
  }) {
    const { skip = 0, take = 10, branchId, type, status, search } = params;

    const where: any = {};

    if (branchId) {
      where.branchId = branchId;
    }

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { groupNumber: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [groups, total] = await Promise.all([
      this.prisma.group.findMany({
        where,
        skip,
        take,
        include: {
          branch: true,
          _count: {
            select: {
              members: true,
              accounts: true,
              loans: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.group.count({ where }),
    ]);

    return {
      data: groups,
      meta: {
        total,
        page: Math.floor(skip / take) + 1,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string) {
    const group = await this.prisma.group.findUnique({
      where: { id },
      include: {
        branch: true,
        members: {
          include: {
            member: {
              select: {
                id: true,
                memberNumber: true,
                firstName: true,
                lastName: true,
                phone: true,
                status: true,
              },
            },
          },
        },
        accounts: {
          include: {
            product: true,
            currency: true,
          },
        },
        loans: {
          include: {
            product: true,
            currency: true,
          },
        },
        _count: {
          select: {
            members: true,
            accounts: true,
            loans: true,
          },
        },
      },
    });

    if (!group) {
      throw new NotFoundException(`Group with ID ${id} not found`);
    }

    return group;
  }

  async findByGroupNumber(groupNumber: string) {
    const group = await this.prisma.group.findUnique({
      where: { groupNumber },
      include: {
        branch: true,
        _count: {
          select: {
            members: true,
            accounts: true,
            loans: true,
          },
        },
      },
    });

    if (!group) {
      throw new NotFoundException(
        `Group with number ${groupNumber} not found`,
      );
    }

    return group;
  }

  async getMembers(id: string) {
    await this.findOne(id);

    const members = await this.prisma.groupMember.findMany({
      where: {
        groupId: id,
        isActive: true,
      },
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            status: true,
          },
        },
      },
      orderBy: {
        joinedDate: 'asc',
      },
    });

    return members;
  }

  async addMember(groupId: string, memberId: string, role?: string) {
    // Check if group exists
    const group = await this.findOne(groupId);

    // Check if member exists
    const member = await this.prisma.member.findUnique({
      where: { id: memberId },
    });

    if (!member) {
      throw new NotFoundException(`Member with ID ${memberId} not found`);
    }

    // Check if member is already in the group
    const existingMembership = await this.prisma.groupMember.findFirst({
      where: {
        groupId,
        memberId,
        isActive: true,
      },
    });

    if (existingMembership) {
      throw new ConflictException('Member is already in this group');
    }

    // Check if group has reached max members
    if (group.maxMembers) {
      const currentMemberCount = await this.prisma.groupMember.count({
        where: {
          groupId,
          isActive: true,
        },
      });

      if (currentMemberCount >= group.maxMembers) {
        throw new BadRequestException(
          'Group has reached maximum number of members',
        );
      }
    }

    // Add member to group
    const groupMember = await this.prisma.groupMember.create({
      data: {
        groupId,
        memberId,
        role: (role as any) || 'MEMBER',
        joinedDate: new Date(),
        isActive: true,
      },
      include: {
        member: {
          select: {
            id: true,
            memberNumber: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
    });

    return groupMember;
  }

  async removeMember(groupId: string, memberId: string) {
    // Check if group exists
    await this.findOne(groupId);

    // Check if member is in the group
    const groupMember = await this.prisma.groupMember.findFirst({
      where: {
        groupId,
        memberId,
        isActive: true,
      },
    });

    if (!groupMember) {
      throw new NotFoundException('Member is not in this group');
    }

    // Deactivate membership
    const updatedMembership = await this.prisma.groupMember.update({
      where: { id: groupMember.id },
      data: {
        isActive: false,
        leftDate: new Date(),
      },
    });

    return updatedMembership;
  }

  async update(id: string, updateGroupDto: UpdateGroupDto) {
    // Check if group exists
    await this.findOne(id);

    // If updating name, check for conflicts
    if (updateGroupDto.name) {
      const existingGroup = await this.prisma.group.findFirst({
        where: {
          id: { not: id },
          name: updateGroupDto.name,
        },
      });

      if (existingGroup) {
        throw new ConflictException(
          'Another group with this name already exists',
        );
      }
    }

    const group = await this.prisma.group.update({
      where: { id },
      data: updateGroupDto,
      include: {
        branch: true,
        _count: {
          select: {
            members: true,
            accounts: true,
            loans: true,
          },
        },
      },
    });

    return group;
  }

  async updateStatus(id: string, status: GroupStatus) {
    await this.findOne(id);

    const group = await this.prisma.group.update({
      where: { id },
      data: { status },
      include: {
        branch: true,
        _count: {
          select: {
            members: true,
            accounts: true,
            loans: true,
          },
        },
      },
    });

    return group;
  }

  async remove(id: string) {
    await this.findOne(id);

    // Soft delete by setting status to DISSOLVED
    const group = await this.prisma.group.update({
      where: { id },
      data: { status: GroupStatus.DISSOLVED },
    });

    return group;
  }

  async getStatistics(branchId?: string) {
    const where: any = {};
    if (branchId) {
      where.branchId = branchId;
    }

    const [total, active, inactive, dissolved, groupsByType] =
      await Promise.all([
        this.prisma.group.count({ where }),
        this.prisma.group.count({
          where: { ...where, status: GroupStatus.ACTIVE },
        }),
        this.prisma.group.count({
          where: { ...where, status: GroupStatus.INACTIVE },
        }),
        this.prisma.group.count({
          where: { ...where, status: GroupStatus.DISSOLVED },
        }),
        this.prisma.group.groupBy({
          by: ['type'],
          where,
          _count: true,
        }),
      ]);

    // Get total members across all groups
    const totalMembers = await this.prisma.groupMember.count({
      where: {
        isActive: true,
        group: where.branchId ? { branchId: where.branchId } : undefined,
      },
    });

    const byType: Record<string, number> = {};
    groupsByType.forEach((item) => {
      byType[item.type] = item._count;
    });

    return {
      total,
      active,
      inactive,
      dissolved,
      byType,
      totalMembers,
      averageMembersPerGroup: total > 0 ? totalMembers / total : 0,
    };
  }

  private async generateGroupNumber(branchId: string): Promise<string> {
    const branch = await this.prisma.branch.findUnique({
      where: { id: branchId },
    });

    if (!branch) {
      throw new BadRequestException('Invalid branch ID');
    }

    // Get the count of groups in this branch
    const count = await this.prisma.group.count({
      where: { branchId },
    });

    // Format: BRANCH_CODE-GRP-YYYYMM-XXXX
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const sequence = String(count + 1).padStart(4, '0');

    return `${branch.code}-GRP-${year}${month}-${sequence}`;
  }
}