import { BadRequestException } from '@nestjs/common';

/** Normalise an Indian mobile number to +91XXXXXXXXXX. */
export function normalizeIndianPhone(input: string): string {
  const digits = (input ?? '').replace(/\D/g, '');
  let local = digits;
  if (digits.startsWith('91') && digits.length === 12) local = digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) local = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(local)) {
    throw new BadRequestException('Enter a valid 10-digit Indian mobile number');
  }
  return `+91${local}`;
}

export function maskPhone(phone: string): string {
  return phone.replace(/(\+91\d{2})\d{6}(\d{2})/, '$1••••••$2');
}
