import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Produit } from '../products/produit.entity';

@Entity('categorie')
export class Categorie {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, unique: true })
  nom: string;

  // Une catégorie regroupe plusieurs produits
  @OneToMany(() => Produit, (p) => p.categorie)
  produits: Produit[];
}
