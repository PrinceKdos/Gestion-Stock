import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Categorie } from '../categories/categorie.entity';
import { MouvementStock } from '../stock/mouvement-stock.entity';
import { Alerte } from '../stock/alerte.entity';

@Entity('produit')
export class Produit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  reference: string;

  @Column({ length: 150 })
  nom: string;

  // MySQL renvoie DECIMAL en texte : le transformer le convertit en nombre
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  prix: number;

  @Column({ default: 0 })
  quantiteStock: number;

  @Column({ default: 0 })
  seuilAlerte: number;

  // RESTRICT : impossible de supprimer une catégorie qui contient des produits
  @ManyToOne(() => Categorie, (c) => c.produits, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  categorie: Categorie;

  @OneToMany(() => MouvementStock, (m) => m.produit)
  mouvements: MouvementStock[];

  @OneToMany(() => Alerte, (a) => a.produit)
  alertes: Alerte[];

  // Méthode du diagramme de classes : stock <= seuil => en alerte
  estEnAlerte(): boolean {
    return this.quantiteStock <= this.seuilAlerte;
  }
}
