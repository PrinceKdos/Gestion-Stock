import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Role } from '../common/enums';
import { MouvementStock } from '../stock/mouvement-stock.entity';
import { Log } from '../logs/log.entity';

// Une seule table pour les 3 rôles (ADMIN, GERANT, PROPRIETAIRE)
@Entity('utilisateur')
export class Utilisateur {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nom: string;

  @Column({ length: 150, unique: true })
  email: string;

  // Mot de passe haché avec bcrypt, jamais en clair.
  // select: false => n'est JAMAIS renvoyé par les requêtes (sauf demande explicite au login)
  @Column({ length: 255, select: false })
  motDePasseHash: string;

  @Column({ type: 'enum', enum: Role })
  role: Role;

  // On désactive un compte au lieu de le supprimer (garde l'historique)
  @Column({ default: true })
  actif: boolean;

  @CreateDateColumn()
  dateCreation: Date;

  @OneToMany(() => MouvementStock, (m) => m.utilisateur)
  mouvements: MouvementStock[];

  @OneToMany(() => Log, (l) => l.utilisateur)
  logs: Log[];
}
