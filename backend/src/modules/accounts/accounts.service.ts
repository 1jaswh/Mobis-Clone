import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/services/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { AccountStatus, AccountType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createAccountDto: CreateAccountDto, branchId: string) {
    // Validate member or group exists
    if (createAccountDto.memberId) {
      const member = await this.prisma.member.findUnique({
        where: { id: createAccountDto.memberId },
      });
      if (!member) {
        throw new BadRequestException('Member not found');
      }
    }

    if (createAccountDto.groupId) {
      const group = await this.prisma.group.findUnique({
        where: { id: createAccountDto.groupId },
      });
      if (!group) {
        throw new BadRequestException('Group not found');
      }
    }

    // Validate product exists
    const product = await this.prisma.product.findUnique({
      where: { id: createAccountDto.productId },
    });

    if (!product || !product.isActive) {
      throw new BadRequestException('Invalid or inactive product');
    }

    // Generate account number
    const accountNumber = await this.generateAccountNumber(
      branchId,
      createAccountDto.accountType,
    );

    // Create account
    const account = await this.prisma.account.create({
      data: {
        accountNumber,
        memberId: createAccountDto.memberId,
        groupId: createAccountDto.groupId,
        productId: createAccountDto.productId,
        currencyId: product.currencyId,
        branchId,
        accountType: createAccountDto.accountType,
        balance: new Decimal(0),
        availableBalance: new Decimal(0),
        minimumBalance: createAccountDto.minimumBalance
          ? new Decimal(createAccountDto.minimumBalance)
          : new Decimal(0),
        interestRate: createAccountDto.interestRate
          ? new Decimal(createAccountDto.interestRate)
          : product.interestRate
            ? new Decimal(product.interestRate.toString())
            : null,
        status: AccountStatus.ACTIVE,
        openedDate: new Date(),
      },
      include: {
        member: true,
        group: true,
        product: true,
        currency: true,
        branch: true,
      },
    });

    return account;
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    branchId?: string;
    memberId?: string;
    groupId?: string;
    accountType?: AccountType;
    status?: AccountStatus;
    search?: string;
  }) {
    const {
      skip = 0,
      take = 10,
      branchId,
      memberId,
      groupId,
      accountType,
      status,
      search,
    } = params;

    const where: any = {};

    if (branchId) {
      where.branchId = branchId;
    }

    if (memberId) {
      where.memberId = memberId;
    }

    if (groupId) {
      where.groupId = groupId;
    }

    if (accountType) {
      where.accountType = accountType;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.accountNumber = { contains: search, mode: 'insensitive' };
    }

    const [accounts, total] = await Promise.all([
      this.prisma.account.findMany({
        where,
        skip,
        take,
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
          group: {
            select: {
              id: true,
              groupNumber: true,
              name: true,
            },
          },
          product: true,
          currency: true,
          branch: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.account.count({ where }),
    ]);

    return {
      data: accounts,
      meta: {
        total,
        page: Math.floor(skip / take) + 1,
        limit: take,
        totalPages: Math.ceil(total / take),
      },
    };
  }

  async findOne(id: string) {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: {
        member: true,
        group: true,
        product: true,
        currency: true,
        branch: true,
        transactions: {
          take: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return account;
  }

  async findByAccountNumber(accountNumber: string) {
    const account = await this.prisma.account.findUnique({
      where: { accountNumber },
      include: {
        member: true,
        group: true,
        product: true,
        currency: true,
        branch: true,
      },
    });

    if (!account) {
      throw new NotFoundException(
        `Account with number ${accountNumber} not found`,
      );
    }

    return account;
  }

  async update(id: string, updateAccountDto: UpdateAccountDto) {
    await this.findOne(id);

    const account = await this.prisma.account.update({
      where: { id },
      data: {
        minimumBalance: updateAccountDto.minimumBalance
          ? new Decimal(updateAccountDto.minimumBalance)
          : undefined,
        interestRate: updateAccountDto.interestRate
          ? new Decimal(updateAccountDto.interestRate)
          : undefined,
      },
      include: {
        member: true,
        group: true,
        product: true,
        currency: true,
        branch: true,
      },
    });

    return account;
  }

  async updateStatus(id: string, status: AccountStatus) {
    await this.findOne(id);

    // Validate status transition
    if (status === AccountStatus.CLOSED) {
      const account = await this.prisma.account.findUnique({
        where: { id },
      });

      if (account && account.balance.toNumber() !== 0) {
        throw new BadRequestException(
          'Cannot close account with non-zero balance',
        );
      }
    }

    const account = await this.prisma.account.update({
      where: { id },
      data: {
        status,
        closedDate: status === AccountStatus.CLOSED ? new Date() : null,
      },
      include: {
        member: true,
        group: true,
        product: true,
        currency: true,
        branch: true,
      },
    });

    return account;
  }

  async getBalance(id: string) {
    const account = await this.prisma.account.findUnique({
      where: { id },
      select: {
        id: true,
        accountNumber: true,
        balance: true,
        availableBalance: true,
        minimumBalance: true,
        currency: {
          select: {
            code: true,
            symbol: true,
          },
        },
      },
    });

    if (!account) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return account;
  }

  async getStatement(
    id: string,
    startDate?: Date,
    endDate?: Date,
    limit: number = 100,
  ) {
    const account = await this.findOne(id);

    const where: any = { accountId: id };

    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) {
        where.transactionDate.gte = startDate;
      }
      if (endDate) {
        where.transactionDate.lte = endDate;
      }
    }

    const transactions = await this.prisma.transaction.findMany({
      where,
      take: limit,
      orderBy: {
        transactionDate: 'desc',
      },
      include: {
        currency: true,
      },
    });

    return {
      account: {
        accountNumber: account.accountNumber,
        accountType: account.accountType,
        balance: account.balance,
        currency: account.currency,
      },
      transactions,
      period: {
        startDate,
        endDate,
      },
    };
  }

  async getStatistics(branchId?: string) {
    const where: any = {};
    if (branchId) {
      where.branchId = branchId;
    }

    const [
      total,
      active,
      dormant,
      closed,
      frozen,
      totalBalance,
      savingsAccounts,
      currentAccounts,
      fixedDeposits,
    ] = await Promise.all([
      this.prisma.account.count({ where }),
      this.prisma.account.count({
        where: { ...where, status: AccountStatus.ACTIVE },
      }),
      this.prisma.account.count({
        where: { ...where, status: AccountStatus.DORMANT },
      }),
      this.prisma.account.count({
        where: { ...where, status: AccountStatus.CLOSED },
      }),
      this.prisma.account.count({
        where: { ...where, status: AccountStatus.FROZEN },
      }),
      this.prisma.account.aggregate({
        where: { ...where, status: AccountStatus.ACTIVE },
        _sum: { balance: true },
      }),
      this.prisma.account.count({
        where: { ...where, accountType: AccountType.SAVINGS },
      }),
      this.prisma.account.count({
        where: { ...where, accountType: AccountType.CURRENT },
      }),
      this.prisma.account.count({
        where: { ...where, accountType: AccountType.FIXED_DEPOSIT },
      }),
    ]);

    return {
      total,
      active,
      dormant,
      closed,
      frozen,
      totalBalance: totalBalance._sum.balance || 0,
      savingsAccounts,
      currentAccounts,
      fixedDeposits,
    };
  }

  private async generateAccountNumber(
    branchId: string,
    accountType: AccountType,
  ): Promise<string> {
    const branch = await this.prisma.branch.findUnique({
      where: { id: branchId },
    });

    if (!branch) {
      throw new BadRequestException('Invalid branch ID');
    }

    // Get the count of accounts in this branch
    const count = await this.prisma.account.count({
      where: { branchId },
    });

    // Account type prefix
    const typePrefix = {
      [AccountType.SAVINGS]: 'SAV',
      [AccountType.CURRENT]: 'CUR',
      [AccountType.FIXED_DEPOSIT]: 'FXD',
      [AccountType.GROUP]: 'GRP',
    };

    // Format: TYPE-BRANCH_CODE-YYYYMMDD-XXXX
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const sequence = String(count + 1).padStart(4, '0');

    return `${typePrefix[accountType]}-${branch.code}-${year}${month}${day}-${sequence}`;
  }
}