import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Valide automatiquement tous les DTO (cours 14.c)
  // whitelist : ignore les champs non déclarés ; forbidNonWhitelisted : refuse la requête s'il y en a
  // transform : convertit les types (ex. "5" -> 5 dans les query params)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Autorise le front React (cours IV.2) : plusieurs adresses possibles, séparées par des virgules
  const origines = config.get<string>('CORS_ORIGIN');
  app.enableCors({
    origin: origines ? origines.split(',').map((o) => o.trim()) : true,
  });

  const port = Number(config.get('PORT', 3000));
  await app.listen(port);
  console.log(`API démarrée sur http://localhost:${port}`);
}
bootstrap();
