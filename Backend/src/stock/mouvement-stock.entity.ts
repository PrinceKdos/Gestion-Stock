import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { TypeMouvement } from '../common/enums';
import { Produit } from '../products/produit.entity';
import { Utilisateur } from '../users/user.entity';

// Un mouvement n'est jamais modifié ni supprimé (traçabilité)
@Entity('mouvement_stock')
export class MouvementStock {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: TypeMouvement })
  type: TypeMouvement;

  @Column()
  quantite: number;

  // Prix du produit AU MOMENT du mouvement (copié par le back-end)
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  prixUnitaire: number;

  @CreateDateColumn()
  date: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  motif: string | null;

  @ManyToOne(() => Produit, (p) => p.mouvements, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  produit: Produit;

  @ManyToOne(() => Utilisateur, (u) => u.mouvements, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  utilisateur: Utilisateur;
}
