import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Alerte } from './alerte.entity';
import { Produit } from '../products/produit.entity';
import { FiltreAlertesDto } from './dto/filtre-alertes.dto';

@Injectable()
export class AlertesService {
  constructor(
    @InjectRepository(Alerte) private readonly repo: Repository<Alerte>,
  ) {}

  // RG8 / RG9 : met les alertes d'un produit en cohérence avec son stock.
  //  - stock <= seuil : s'il n'y a pas d'alerte ouverte, on en crée une
  //  - stock  > seuil : on clôture les alertes ouvertes
  // Reçoit un "manager" pour pouvoir tourner DANS la transaction du mouvement.
  async synchroniser(manager: EntityManager, produit: Produit) {
    const repo = manager.getRepository(Alerte);
    const ouvertes = await repo.find({
      where: { produit: { id: produit.id }, traitee: false },
    });

    if (produit.estEnAlerte()) {
      if (ouvertes.length === 0) {
        await repo.save(repo.create({ produit: { id: produit.id } }));
      }
    } else if (ouvertes.length > 0) {
      await repo.update(
        ouvertes.map((a) => a.id),
        { traitee: true },
      );
    }
  }

  // Cas d'utilisation « Consulter les alertes » (Propriétaire)
  async findAll(filtre: FiltreAlertesDto) {
    const qb = this.repo
      .createQueryBuilder('a')
      .leftJoin('a.produit', 'p')
      .addSelect(['p.id', 'p.reference', 'p.nom', 'p.quantiteStock', 'p.seuilAlerte'])
      .orderBy('a.date', 'DESC');

    if (filtre.traitee !== undefined) {
      qb.where('a.traitee = :traitee', { traitee: filtre.traitee });
    }
    return qb.getMany();
  }
}
