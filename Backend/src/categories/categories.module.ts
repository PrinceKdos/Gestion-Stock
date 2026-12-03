import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Categorie } from './categorie.entity';
import { Produit } from '../products/produit.entity';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Categorie, Produit])],
  controllers: [CategoriesController],
  providers: [CategoriesService],
})
export class CategoriesModule {}
