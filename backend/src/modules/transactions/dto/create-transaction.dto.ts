import { IsNotEmpty, IsString, IsNumber, IsEnum, IsOptional, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransactionType, PaymentMethod } from '@prisma/client';

export class CreateTransactionDto {
  @ApiProperty({ description: 'Account ID (optional for some transaction types)' })
  @IsOptional()
  @IsString()
  accountId?: string;

  @ApiProperty({ description: 'Member ID (optional)' })
  @IsOptional()
  @IsString()
  memberId?: string;

  @ApiProperty({ enum: TransactionType, description: 'Type of transaction' })
  @IsNotEmpty()
  @IsEnum(TransactionType)
  transactionType!: TransactionType;

  @ApiProperty({ description: 'Transaction amount', example: 50000 })
  @IsNotEmpty()
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @ApiProperty({ enum: PaymentMethod, description: 'Payment method' })
  @IsNotEmpty()
  @IsEnum(PaymentMethod)
  paymentMethod!: PaymentMethod;

  @ApiProperty({ description: 'Transaction description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Reference number', required: false })
  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @ApiProperty({ description: 'External reference (e.g., mobile money transaction ID)', required: false })
  @IsOptional()
  @IsString()
  externalReference?: string;

  @ApiProperty({ description: 'Payment provider ID', required: false })
  @IsOptional()
  @IsString()
  paymentProviderId?: string;
}