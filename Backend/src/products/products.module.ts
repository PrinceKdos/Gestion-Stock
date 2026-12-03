import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Produit } from './produit.entity';
import { Categorie } from '../categories/categorie.entity';
import { MouvementStock } from '../stock/mouvement-stock.entity';
import { Alerte } from '../stock/alerte.entity';
import { StockModule } from '../stock/stock.module';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';

@Module({
  // StockModule exporte AlertesService (resynchronisation des alertes après modification d'un produit)
  imports: [
    TypeOrmModule.forFeature([Produit, Categorie, MouvementStock, Alerte]),
    StockModule,
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
