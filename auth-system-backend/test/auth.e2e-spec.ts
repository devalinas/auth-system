import cookieParser from 'cookie-parser';
import session from 'express-session';
import { hash } from 'argon2';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { MailService } from '../src/libs/mail/mail.service';
import { PrismaService } from '../src/prisma/prisma.service';

const E2E_EMAIL = 'e2e-auth@test.local';
const E2E_PASSWORD = 'password123';
const E2E_NAME = 'E2E User';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let mailService: jest.Mocked<MailService>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MailService)
      .useValue({
        sendConfirmationEmail: jest.fn().mockResolvedValue(undefined),
        sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
        sendTwoFactorTokenEmail: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser('e2e-cookie-secret'));
    app.use(
      session({
        secret: 'e2e-session-secret',
        name: 'e2e-session',
        resave: false,
        saveUninitialized: false,
      }),
    );
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
    );

    await app.init();

    prisma = moduleFixture.get(PrismaService);
    mailService = moduleFixture.get(MailService) as jest.Mocked<MailService>;

    await cleanTestUser();
  });

  afterAll(async () => {
    await cleanTestUser();
    await app.close();
  });

  async function cleanTestUser() {
    await prisma.token.deleteMany({ where: { email: E2E_EMAIL } });
    await prisma.account.deleteMany({ where: { user: { email: E2E_EMAIL } } });
    await prisma.user.deleteMany({ where: { email: E2E_EMAIL } });
  }

  async function createVerifiedUser() {
    return prisma.user.create({
      data: {
        email: E2E_EMAIL,
        password: await hash(E2E_PASSWORD),
        displayName: E2E_NAME,
        picture: '',
        method: 'CREDENTIALS',
        isEmailVerified: true,
      },
    });
  }

  async function loginAndGetCookie(): Promise<string[]> {
    const res = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: E2E_EMAIL, password: E2E_PASSWORD });
    return res.headers['set-cookie'] as unknown as string[];
  }

  describe('POST /api/auth/register', () => {
    afterEach(async () => {
      await cleanTestUser();
      jest.clearAllMocks();
    });

    it('200 — creates user and sends verification email', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: E2E_EMAIL,
          password: E2E_PASSWORD,
          name: E2E_NAME,
          passwordConfirmation: E2E_PASSWORD,
        })
        .expect(200);

      expect(mailService.sendConfirmationEmail).toHaveBeenCalledWith(
        E2E_EMAIL,
        expect.any(String),
      );

      const user = await prisma.user.findUnique({ where: { email: E2E_EMAIL } });
      expect(user?.isEmailVerified).toBe(false);
    });

    it('409 — rejects duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: E2E_EMAIL,
          password: E2E_PASSWORD,
          name: E2E_NAME,
          passwordConfirmation: E2E_PASSWORD,
        });

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: E2E_EMAIL,
          password: E2E_PASSWORD,
          name: E2E_NAME,
          passwordConfirmation: E2E_PASSWORD,
        })
        .expect(409);
    });

    it('400 — rejects mismatched password confirmation', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: E2E_EMAIL,
          password: E2E_PASSWORD,
          name: E2E_NAME,
          passwordConfirmation: 'different',
        })
        .expect(400);
    });

    it('400 — rejects missing required fields', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ email: E2E_EMAIL })
        .expect(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      await createVerifiedUser();
    });

    afterAll(async () => {
      await cleanTestUser();
    });

    it('200 — returns user without password field and sets session cookie', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: E2E_EMAIL, password: E2E_PASSWORD })
        .expect(200);

      expect(res.body.user.email).toBe(E2E_EMAIL);
      expect(res.body.user.password).toBeUndefined();
      expect(res.headers['set-cookie']).toBeDefined();
    });

    it('401 — rejects wrong password', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: E2E_EMAIL, password: 'wrong-password' })
        .expect(401);
    });

    it('401 — rejects unknown email', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'nobody@test.local', password: E2E_PASSWORD })
        .expect(401);
    });

    it('401 — rejects unverified email and resends verification', async () => {
      await prisma.user.update({
        where: { email: E2E_EMAIL },
        data: { isEmailVerified: false },
      });

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: E2E_EMAIL, password: E2E_PASSWORD })
        .expect(401);

      expect(mailService.sendConfirmationEmail).toHaveBeenCalledWith(
        E2E_EMAIL,
        expect.any(String),
      );

      await prisma.user.update({
        where: { email: E2E_EMAIL },
        data: { isEmailVerified: true },
      });
    });
  });

  describe('POST /api/auth/logout', () => {
    beforeAll(async () => {
      await createVerifiedUser();
    });

    afterAll(async () => {
      await cleanTestUser();
    });

    it('200 — destroys session for authenticated user', async () => {
      const cookie = await loginAndGetCookie();

      await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Cookie', cookie)
        .expect(200);
    });

    it('profile returns 401 after logout', async () => {
      const cookie = await loginAndGetCookie();

      await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Cookie', cookie);

      await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Cookie', cookie)
        .expect(401);
    });
  });

  describe('GET /api/users/profile', () => {
    beforeAll(async () => {
      await createVerifiedUser();
    });

    afterAll(async () => {
      await cleanTestUser();
    });

    it('401 — rejects request without session', async () => {
      await request(app.getHttpServer()).get('/api/users/profile').expect(401);
    });

    it('200 — returns profile for authenticated user', async () => {
      const cookie = await loginAndGetCookie();

      const res = await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Cookie', cookie)
        .expect(200);

      expect(res.body.email).toBe(E2E_EMAIL);
      expect(res.body.password).toBeUndefined();
    });
  });
});
