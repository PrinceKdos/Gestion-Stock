import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Utilisateur } from '../users/user.entity';

// Journal d'audit : écriture seule, visible uniquement par le Propriétaire
@Entity('log')
export class Log {
  @PrimaryGeneratedColumn()
  id: number;

  // CONNEXION, CREATION, MODIFICATION, SUPPRESSION, ENTREE_STOCK, SORTIE_STOCK...
  @Column({ length: 50 })
  action: string;

  // PRODUIT, CATEGORIE, UTILISATEUR...
  @Column({ length: 50 })
  entite: string;

  // Simple entier sans clé étrangère : peut pointer vers plusieurs tables
  @Column({ type: 'int', nullable: true })
  entiteId: number | null;

  // Jamais de mot de passe ni de donnée sensible ici
  @Column({ type: 'text', nullable: true })
  details: string | null;

  @CreateDateColumn()
  date: Date;

  @ManyToOne(() => Utilisateur, (u) => u.logs, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  utilisateur: Utilisateur;
}
