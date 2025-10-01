import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID,
  IsEnum,
  IsOptional,
  IsDecimal,
  IsNotEmpty,
} from 'class-validator';
import { AccountType } from '@prisma/client';

export class CreateAccountDto {
  @ApiPropertyOptional({
    description: 'Member ID (required for individual accounts)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  @IsOptional()
  memberId?: string;

  @ApiPropertyOptional({
    description: 'Group ID (required for group accounts)',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsUUID()
  @IsOptional()
  groupId?: string;

  @ApiProperty({
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174002',
  })
  @IsUUID()
  @IsNotEmpty()
  productId!: string;

  @ApiProperty({
    description: 'Account type',
    enum: AccountType,
    example: AccountType.SAVINGS,
  })
  @IsEnum(AccountType)
  @IsNotEmpty()
  accountType!: AccountType;

  @ApiPropertyOptional({
    description: 'Minimum balance required',
    example: '50000',
  })
  @IsDecimal()
  @IsOptional()
  minimumBalance?: string;

  @ApiPropertyOptional({
    description: 'Interest rate (percentage)',
    example: '5.5',
  })
  @IsDecimal()
  @IsOptional()
  interestRate?: string;
}