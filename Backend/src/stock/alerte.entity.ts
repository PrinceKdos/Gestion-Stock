import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Produit } from '../products/produit.entity';

// Créée quand stock <= seuil, marquée "traitee" quand le stock remonte
@Entity('alerte')
export class Alerte {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  date: Date;

  @Column({ default: false })
  traitee: boolean;

  @ManyToOne(() => Produit, (p) => p.alertes, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  produit: Produit;
}
