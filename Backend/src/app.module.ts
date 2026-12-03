import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { StockModule } from './stock/stock.module';
import { LogsModule } from './logs/logs.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    // Rend le fichier .env lisible partout (sans réimporter le module)
    ConfigModule.forRoot({ isGlobal: true }),

    // Connexion MySQL : les valeurs viennent du .env
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT', 3306)), // le .env donne du texte -> on convertit
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true, // charge les entités déclarées avec forFeature
        // DEV uniquement : crée/modifie les tables automatiquement (DB_SYNC=false en production)
        synchronize: config.get<string>('DB_SYNC', 'true') === 'true',
      }),
    }),

    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    StockModule,
    LogsModule,
    ReportsModule,
  ],
})
export class AppModule {}
