import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { MemberStatus } from '@prisma/client';

@Injectable()
export class MembersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createMemberDto: CreateMemberDto, branchId: string) {
    // Check if member with same national ID or phone already exists
    const existingMember = await this.prisma.member.findFirst({
      where: {
        OR: [
          { nationalId: createMemberDto.nationalId },
          { phone: createMemberDto.phone },
        ],
      },
    });

    if (existingMember) {
      if (existingMember.nationalId === createMemberDto.nationalId) {
        throw new ConflictException(
          'Member with this National ID already exists',
        );
      }
      throw new ConflictException(
        'Member with this phone number already exists',
      );
    }

    // Generate member number
    const memberNumber = await this.generateMemberNumber(branchId);

    // Create member
    const member = await this.prisma.member.create({
      data: {
        ...createMemberDto,
        memberNumber,
        branchId,
        status: MemberStatus.ACTIVE,
      },
      include: {
        branch: true,
      },
    });

    return member;
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    branchId?: string;
    status?: MemberStatus;
    search?: string;
  }) {
    const { skip = 0, take = 10, branchId, status, search } = params;

    const where: any = {};

    if (branchId) {
      where.branchId = branchId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { memberNumber: { contains: search, mode: 'insensitive' } },
        { nationalId: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [members, total] = await Promise.all([
      this.prisma.member.findMany({
        where,
        skip,
        take,
        include: {
          branch: true,
          _count: {
            select: {
              accounts: true,
              loans: true,
              groupMemberships: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.member.count({ where }),
    ]);

    return {
      data: members,
      meta: {
        total,
        page: Math.floor(skip / take) + 1,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string) {
    const member = await this.prisma.member.findUnique({
      where: { id },
      include: {
        branch: true,
        documents: true,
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
        groupMemberships: {
          include: {
            group: true,
          },
        },
        _count: {
          select: {
            transactions: true,
          },
        },
      },
    });

    if (!member) {
      throw new NotFoundException(`Member with ID ${id} not found`);
    }

    return member;
  }

  async findByMemberNumber(memberNumber: string) {
    const member = await this.prisma.member.findUnique({
      where: { memberNumber },
      include: {
        branch: true,
        documents: true,
      },
    });

    if (!member) {
      throw new NotFoundException(
        `Member with number ${memberNumber} not found`,
      );
    }

    return member;
  }

  async update(id: string, updateMemberDto: UpdateMemberDto) {
    // Check if member exists
    await this.findOne(id);

    // If updating national ID or phone, check for conflicts
    if (updateMemberDto.nationalId || updateMemberDto.phone) {
      const conflictWhere: any = {
        id: { not: id },
        OR: [],
      };

      if (updateMemberDto.nationalId) {
        conflictWhere.OR.push({ nationalId: updateMemberDto.nationalId });
      }

      if (updateMemberDto.phone) {
        conflictWhere.OR.push({ phone: updateMemberDto.phone });
      }

      const existingMember = await this.prisma.member.findFirst({
        where: conflictWhere,
      });

      if (existingMember) {
        if (existingMember.nationalId === updateMemberDto.nationalId) {
          throw new ConflictException(
            'Another member with this National ID already exists',
          );
        }
        throw new ConflictException(
          'Another member with this phone number already exists',
        );
      }
    }

    const member = await this.prisma.member.update({
      where: { id },
      data: updateMemberDto,
      include: {
        branch: true,
      },
    });

    return member;
  }

  async updateStatus(id: string, status: MemberStatus) {
    await this.findOne(id);

    const member = await this.prisma.member.update({
      where: { id },
      data: { status },
      include: {
        branch: true,
      },
    });

    return member;
  }

  async verifyKyc(id: string, verifiedBy: string) {
    await this.findOne(id);

    const member = await this.prisma.member.update({
      where: { id },
      data: {
        kycVerifiedAt: new Date(),
        kycVerifiedBy: verifiedBy,
      },
      include: {
        branch: true,
        verifiedBy: true,
      },
    });

    return member;
  }

  async remove(id: string) {
    await this.findOne(id);

    // Soft delete by setting status to DELETED
    const member = await this.prisma.member.update({
      where: { id },
      data: { status: MemberStatus.DELETED },
    });

    return member;
  }

  async getStatistics(branchId?: string) {
    const where: any = {};
    if (branchId) {
      where.branchId = branchId;
    }

    const [
      total,
      active,
      inactive,
      suspended,
      kycVerified,
      withAccounts,
      withLoans,
    ] = await Promise.all([
      this.prisma.member.count({ where }),
      this.prisma.member.count({
        where: { ...where, status: MemberStatus.ACTIVE },
      }),
      this.prisma.member.count({
        where: { ...where, status: MemberStatus.INACTIVE },
      }),
      this.prisma.member.count({
        where: { ...where, status: MemberStatus.SUSPENDED },
      }),
      this.prisma.member.count({
        where: { ...where, kycVerifiedAt: { not: null } },
      }),
      this.prisma.member.count({
        where: { ...where, accounts: { some: {} } },
      }),
      this.prisma.member.count({
        where: { ...where, loans: { some: {} } },
      }),
    ]);

    return {
      total,
      active,
      inactive,
      suspended,
      kycVerified,
      withAccounts,
      withLoans,
      kycVerificationRate: total > 0 ? (kycVerified / total) * 100 : 0,
    };
  }

  private async generateMemberNumber(branchId: string): Promise<string> {
    const branch = await this.prisma.branch.findUnique({
      where: { id: branchId },
    });

    if (!branch) {
      throw new BadRequestException('Invalid branch ID');
    }

    // Get the count of members in this branch
    const count = await this.prisma.member.count({
      where: { branchId },
    });

    // Format: BRANCH_CODE-YYYYMM-XXXX
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const sequence = String(count + 1).padStart(4, '0');

    return `${branch.code}-${year}${month}-${sequence}`;
  }
}