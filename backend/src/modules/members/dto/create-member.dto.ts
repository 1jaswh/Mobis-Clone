import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  IsDateString,
  IsEnum,
  IsDecimal,
  Matches,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Gender, MaritalStatus } from '@prisma/client';

export class CreateMemberDto {
  @ApiProperty({
    description: 'Member first name',
    example: 'John',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  firstName!: string;

  @ApiPropertyOptional({
    description: 'Member middle name',
    example: 'Paul',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  middleName?: string;

  @ApiProperty({
    description: 'Member last name',
    example: 'Doe',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  lastName!: string;

  @ApiProperty({
    description: 'Date of birth (YYYY-MM-DD)',
    example: '1990-01-15',
  })
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth!: string;

  @ApiProperty({
    description: 'Gender',
    enum: Gender,
    example: Gender.MALE,
  })
  @IsEnum(Gender)
  @IsNotEmpty()
  gender!: Gender;

  @ApiProperty({
    description: 'National ID number',
    example: 'CM12345678901234',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(50)
  nationalId!: string;

  @ApiProperty({
    description: 'Phone number (Ugandan format)',
    example: '+256700123456',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+256[0-9]{9}$/, {
    message: 'Phone number must be in Ugandan format (+256XXXXXXXXX)',
  })
  phone!: string;

  @ApiPropertyOptional({
    description: 'Alternative phone number',
    example: '+256750987654',
  })
  @IsString()
  @IsOptional()
  @Matches(/^\+256[0-9]{9}$/, {
    message: 'Phone number must be in Ugandan format (+256XXXXXXXXX)',
  })
  alternativePhone?: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: 'Physical address',
    example: 'Plot 123, Kampala Road',
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({
    description: 'Village',
    example: 'Nakawa',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  village?: string;

  @ApiPropertyOptional({
    description: 'Parish',
    example: 'Nakawa Parish',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  parish?: string;

  @ApiPropertyOptional({
    description: 'Sub-county',
    example: 'Nakawa Division',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  subCounty?: string;

  @ApiPropertyOptional({
    description: 'District',
    example: 'Kampala',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  district?: string;

  @ApiPropertyOptional({
    description: 'Postal code',
    example: '00256',
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  postalCode?: string;

  @ApiPropertyOptional({
    description: 'Occupation',
    example: 'Teacher',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  occupation?: string;

  @ApiPropertyOptional({
    description: 'Employer name',
    example: 'Kampala Primary School',
  })
  @IsString()
  @IsOptional()
  @MaxLength(200)
  employer?: string;

  @ApiPropertyOptional({
    description: 'Monthly income in UGX',
    example: '1500000',
  })
  @IsDecimal()
  @IsOptional()
  monthlyIncome?: string;

  @ApiPropertyOptional({
    description: 'Marital status',
    enum: MaritalStatus,
    example: MaritalStatus.MARRIED,
  })
  @IsEnum(MaritalStatus)
  @IsOptional()
  maritalStatus?: MaritalStatus;

  @ApiPropertyOptional({
    description: 'Next of kin name',
    example: 'Jane Doe',
  })
  @IsString()
  @IsOptional()
  @MaxLength(200)
  nextOfKinName?: string;

  @ApiPropertyOptional({
    description: 'Next of kin phone number',
    example: '+256700111222',
  })
  @IsString()
  @IsOptional()
  @Matches(/^\+256[0-9]{9}$/, {
    message: 'Phone number must be in Ugandan format (+256XXXXXXXXX)',
  })
  nextOfKinPhone?: string;

  @ApiPropertyOptional({
    description: 'Relationship to next of kin',
    example: 'Spouse',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  nextOfKinRelationship?: string;

  @ApiPropertyOptional({
    description: 'Photo URL',
    example: 'https://example.com/photos/member.jpg',
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  photoUrl?: string;
}