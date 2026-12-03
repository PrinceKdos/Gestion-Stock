import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MouvementStock } from './mouvement-stock.entity';
import { Alerte } from './alerte.entity';
import { Produit } from '../products/produit.entity';
import { StockService } from './stock.service';
import { AlertesService } from './alertes.service';
import { StockController } from './stock.controller';

@Module({
  imports: [TypeOrmModule.forFeature([MouvementStock, Alerte, Produit])],
  controllers: [StockController],
  providers: [StockService, AlertesService],
  exports: [AlertesService], // utilisé par ProductsModule
})
export class StockModule {}
