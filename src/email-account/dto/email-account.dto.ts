import { IsEmail, IsString, IsNumber, IsBoolean, IsEnum, IsOptional, IsArray } from 'class-validator';
import { AuthType } from '../schemas/email-account.schema';

export class CreateEmailAccountDto {
  @IsEmail()
  email: string;

  @IsString()
  imapHost: string;

  @IsNumber()
  imapPort: number;

  @IsBoolean()
  @IsOptional()
  imapSecure?: boolean;

  @IsEnum(AuthType)
  authType: AuthType;

  @IsString()
  @IsOptional()
  username?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  oauthToken?: string;

  @IsString()
  @IsOptional()
  oauthRefreshToken?: string;

  @IsString()
  @IsOptional()
  displayName?: string;

  @IsArray()
  @IsOptional()
  foldersToSync?: string[];
}

export class UpdateEmailAccountDto {
  @IsString()
  @IsOptional()
  displayName?: string;

  @IsArray()
  @IsOptional()
  foldersToSync?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}