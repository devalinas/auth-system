import { randomInt } from 'node:crypto';
import { TokenType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

import { PrismaService } from '@/prisma/prisma.service';

/**
 * This function generates a token for a given email and type, with a specified time-to-live (TTL) in milliseconds. 
 * It first deletes any existing tokens for the same email and type, then creates a new token with the provided generator function (defaulting to a UUID generator).
 * @param prisma The PrismaService instance used to interact with the database.
 * @param email The email address for which the token is being generated.
 * @param type The type of token being generated (e.g., confirmation, password reset, 2FA).
 * @param ttlMs The time-to-live (TTL) of the token in milliseconds.
 * @param generator A function to generate the token string. Defaults to a UUID generator.
 * @returns A promise that resolves to the created token object.
 */
export async function generateToken(
	prisma: PrismaService,
	email: string,
	type: TokenType,
	ttlMs: number,
	generator: () => string = () => uuidv4()
) {
	const token = generator();
	const expiresAt = new Date(Date.now() + ttlMs);

	await prisma.token.deleteMany({ where: { email, type } });

	return prisma.token.create({ data: { email, token, type, expiresAt } });
}

/**
 * This function generates a numeric token for a given email and type, with a specified time-to-live (TTL) in milliseconds.
 * It uses the generateToken function with a numeric token generator.
 * @param prisma The PrismaService instance used to interact with the database.
 * @param email The email address for which the token is being generated.
 * @param type The type of token being generated (e.g., confirmation, password reset, 2FA).
 * @param ttlMs The time-to-live (TTL) of the token in milliseconds.
 * @returns A promise that resolves to the created token object.
 */
export const generateNumericToken = (
	prisma: PrismaService,
	email: string,
	type: TokenType,
	ttlMs: number
) => generateToken(prisma, email, type, ttlMs, () => randomInt(100000, 1000000).toString());
