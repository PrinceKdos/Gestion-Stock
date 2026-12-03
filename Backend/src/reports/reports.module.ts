import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Produit } from '../products/produit.entity';
import { MouvementStock } from '../stock/mouvement-stock.entity';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Produit, MouvementStock])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
