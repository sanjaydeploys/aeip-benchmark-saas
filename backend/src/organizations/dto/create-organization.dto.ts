import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsIn,
} from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

/** Valid plan tiers — mirrors the Plan enum on the entity. */
const VALID_PLANS = ['free', 'pro', 'enterprise'] as const;

export class CreateOrganizationDto {
  /**
   * Display name for the organization.
   * A URL-safe slug is derived from this value automatically.
   */
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  /**
   * Billing / feature plan tier.
   * Defaults to "free" when omitted.
   */
  @IsOptional()
  @IsString()
  @IsIn(VALID_PLANS, {
    message: `plan must be one of: ${VALID_PLANS.join(', ')}`,
  })
  plan?: (typeof VALID_PLANS)[number];
}

/**
 * All fields are optional for PATCH — PartialType makes every property
 * from CreateOrganizationDto optional while preserving its validators.
 */
export class UpdateOrganizationDto extends PartialType(CreateOrganizationDto) {}
