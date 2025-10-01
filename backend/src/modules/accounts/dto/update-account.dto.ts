import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDecimal, IsOptional } from 'class-validator';

export class UpdateAccountDto {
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