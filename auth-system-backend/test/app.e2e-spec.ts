import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import request from 'supertest'

import { AppModule } from '../src/app.module'
import { MailService } from '../src/libs/mail/mail.service'

describe('App (e2e)', () => {
	let app: INestApplication

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule]
		})
			.overrideProvider(MailService)
			.useValue({
				sendConfirmationEmail: jest.fn(),
				sendPasswordResetEmail: jest.fn(),
				sendTwoFactorTokenEmail: jest.fn()
			})
			.compile()

		app = moduleFixture.createNestApplication()
		app.setGlobalPrefix('api')
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	it('unknown route returns 404', async () => {
		await request(app.getHttpServer()).get('/api/unknown-route').expect(404)
	})

	it('auth register route exists (not 404)', async () => {
		const res = await request(app.getHttpServer()).post(
			'/api/auth/register'
		)
		expect(res.status).not.toBe(404)
	})
})
