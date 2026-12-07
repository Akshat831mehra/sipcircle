import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import express from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const logger = new Logger('Bootstrap');

  app.use('/api/v1/payments/webhook/razorpay', express.raw({ type: 'application/json' }));
  app.use(helmet({ crossOriginResourcePolicy: false }));

  const allowed = [
    process.env.WEB_PUBLIC_URL ?? 'http://localhost:3000',
    process.env.DASHBOARD_PUBLIC_URL ?? 'http://localhost:3001',
    'http://localhost:8081',
  ];
  app.enableCors({ origin: allowed, credentials: true });

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );

  const config = new DocumentBuilder()
    .setTitle('SipCircle API')
    .setDescription('Jaipur multi-café coffee membership platform')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  logger.log(`SipCircle API listening on http://localhost:${port} (docs at /api/docs)`);

  if (process.env.NODE_ENV === 'production') {
    const required = ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'QR_SIGNING_SECRET', 'DATABASE_URL'];
    const missing = required.filter((k) => !process.env[k]);
    if (missing.length) logger.error(`Missing production secrets: ${missing.join(', ')}`);
  }
}

void bootstrap();
