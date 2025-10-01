import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDateString,
  MinLength,
  MaxLength,
  Min,
} from 'class-validator';
import { GroupType, MeetingFrequency } from '@prisma/client';

export class CreateGroupDto {
  @ApiProperty({
    description: 'Group name',
    example: 'Kampala Women Savings Group',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    description: 'Group type',
    enum: GroupType,
    example: GroupType.SAVINGS,
  })
  @IsEnum(GroupType)
  @IsNotEmpty()
  type!: GroupType;

  @ApiProperty({
    description: 'Group description',
    example: 'A savings group for women entrepreneurs in Kampala',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Meeting frequency',
    enum: MeetingFrequency,
    example: MeetingFrequency.WEEKLY,
  })
  @IsEnum(MeetingFrequency)
  @IsNotEmpty()
  meetingFrequency!: MeetingFrequency;

  @ApiProperty({
    description: 'Meeting day (e.g., Monday, Tuesday)',
    example: 'Monday',
    required: false,
  })
  @IsString()
  @IsOptional()
  meetingDay?: string;

  @ApiProperty({
    description: 'Meeting time (HH:MM format)',
    example: '14:00',
    required: false,
  })
  @IsString()
  @IsOptional()
  meetingTime?: string;

  @ApiProperty({
    description: 'Meeting location',
    example: 'Community Center, Nakawa',
    required: false,
  })
  @IsString()
  @IsOptional()
  meetingLocation?: string;

  @ApiProperty({
    description: 'Minimum number of members required',
    example: 5,
    minimum: 1,
  })
  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  minMembers!: number;

  @ApiProperty({
    description: 'Maximum number of members allowed',
    example: 30,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  maxMembers?: number;

  @ApiProperty({
    description: 'Registration fee in UGX',
    example: 10000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  registrationFee!: number;

  @ApiProperty({
    description: 'Monthly contribution amount in UGX',
    example: 50000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  monthlyContribution!: number;

  @ApiProperty({
    description: 'Group formation date',
    example: '2024-01-01',
  })
  @IsDateString()
  @IsNotEmpty()
  formationDate!: string;

  @ApiProperty({
    description: 'Village name',
    example: 'Nakawa',
    required: false,
  })
  @IsString()
  @IsOptional()
  village?: string;

  @ApiProperty({
    description: 'Parish name',
    example: 'Nakawa Parish',
    required: false,
  })
  @IsString()
  @IsOptional()
  parish?: string;

  @ApiProperty({
    description: 'Sub-county name',
    example: 'Nakawa Division',
    required: false,
  })
  @IsString()
  @IsOptional()
  subCounty?: string;

  @ApiProperty({
    description: 'District name',
    example: 'Kampala',
    required: false,
  })
  @IsString()
  @IsOptional()
  district?: string;

  @ApiProperty({
    description: 'Branch ID',
    example: 'clx1234567890',
    required: false,
  })
  @IsString()
  @IsOptional()
  branchId?: string;
}