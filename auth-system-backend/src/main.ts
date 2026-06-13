import ms from 'ms';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { createClient } from 'redis';
import { RedisStore } from 'connect-redis';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common/pipes/validation.pipe';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const redis = createClient({ url: config.getOrThrow<string>('REDIS_URL') });
  await redis.connect();
  
  app.setGlobalPrefix('api');
  app.use(cookieParser(config.getOrThrow('COOKIES_SECRET')));
  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  app.use(session({
    secret: config.getOrThrow<string>('SESSION_SECRET'),
    name: config.getOrThrow<string>('SESSION_NAME'),
    resave: true,
    saveUninitialized: false, // Only save sessions with user's id
    cookie: {
      domain: config.getOrThrow<string>('SESSION_DOMAIN'),
      secure: config.getOrThrow<string>('SESSION_SECURE') === 'true',
      maxAge: ms(config.getOrThrow<string>('SESSION_MAX_AGE')),
      httpOnly: config.getOrThrow<string>('SESSION_HTTP_ONLY') === 'true',
      sameSite: 'lax'
    },
    store: new RedisStore({
      client: redis,
      prefix: config.getOrThrow<string>('SESSION_FOLDER')
    }),
  }));
 
  app.enableCors({
    origin: config.getOrThrow<string>('ALLOWED_ORIGIN'),
    credentials: true,
    exposedHeaders: ['Set-Cookie'],
  });

  await app.listen(config.getOrThrow<number>('APP_PORT'));
}
bootstrap();
