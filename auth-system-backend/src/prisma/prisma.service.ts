import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class PrismaService
	extends PrismaClient
	implements OnModuleInit, OnModuleDestroy
{
	constructor() {
		const adapter = new PrismaPg({
			connectionString: process.env.POSTGRES_URL
		})
		super({ adapter })
	}

	/**
	 * Connects to the database when the module is initialized
	 */
	public async onModuleInit(): Promise<void> {
		await this.$connect()
	}

	/**
	 * Disconnects from the database when the module is destroyed
	 */
	public async onModuleDestroy(): Promise<void> {
		await this.$disconnect()
	}
}
