import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { MouvementStock } from './mouvement-stock.entity';
import { AlertesService } from './alertes.service';
import { Produit } from '../products/produit.entity';
import { CreateMouvementDto } from './dto/create-mouvement.dto';
import { FiltreMouvementsDto } from './dto/filtre-mouvements.dto';
import { TypeMouvement } from '../common/enums';
import { debutDeJournee, finDeJournee } from '../common/date.util';

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(MouvementStock)
    private readonly mouvements: Repository<MouvementStock>,
    private readonly alertes: AlertesService,
    private readonly dataSource: DataSource,
  ) {}

  // Cas d'utilisation « Enregistrer une entrée / sortie de stock » (RG5 à RG9)
  // Tout se passe dans UNE transaction : si une étape échoue, rien n'est enregistré.
  enregistrerMouvement(dto: CreateMouvementDto, utilisateurId: number) {
    return this.dataSource.transaction(async (manager) => {
      // Verrou : deux sorties simultanées sur le même produit s'exécutent l'une après l'autre
      const produit = await manager.findOne(Produit, {
        where: { id: dto.produitId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!produit) throw new NotFoundException('Produit introuvable');

      // RG6 : pas de sortie supérieure au stock disponible
      if (dto.type === TypeMouvement.SORTIE && dto.quantite > produit.quantiteStock) {
        throw new BadRequestException(
          `Stock insuffisant : ${produit.quantiteStock} disponible(s), ${dto.quantite} demandé(s)`,
        );
      }

      // Mise à jour du stock
      produit.quantiteStock +=
        dto.type === TypeMouvement.ENTREE ? dto.quantite : -dto.quantite;
      await manager.save(produit);

      // RG7 : trace du mouvement (jamais modifié ensuite).
      // prixUnitaire = prix du produit À CET INSTANT, copié par le back-end.
      const mouvement = await manager.save(
        manager.create(MouvementStock, {
          type: dto.type,
          quantite: dto.quantite,
          prixUnitaire: produit.prix,
          motif: dto.motif ?? null,
          produit: { id: produit.id },
          utilisateur: { id: utilisateurId },
        }),
      );

      // RG8 / RG9 : création ou clôture de l'alerte
      await this.alertes.synchroniser(manager, produit);

      return {
        id: mouvement.id,
        type: mouvement.type,
        quantite: mouvement.quantite,
        prixUnitaire: mouvement.prixUnitaire,
        motif: mouvement.motif,
        date: mouvement.date,
        produit: {
          id: produit.id,
          reference: produit.reference,
          nom: produit.nom,
          quantiteStock: produit.quantiteStock,
        },
        enAlerte: produit.estEnAlerte(),
      };
    });
  }

  // Cas d'utilisation « Consulter l'historique des mouvements » (Propriétaire)
  async historique(filtre: FiltreMouvementsDto) {
    const page = filtre.page ?? 1;
    const limit = filtre.limit ?? 50;

    const qb = this.mouvements
      .createQueryBuilder('m')
      .leftJoin('m.produit', 'p')
      .addSelect(['p.id', 'p.reference', 'p.nom'])
      .leftJoin('m.utilisateur', 'u')
      .addSelect(['u.id', 'u.nom', 'u.role'])
      .orderBy('m.date', 'DESC')
      .addOrderBy('m.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (filtre.produitId) qb.andWhere('p.id = :produitId', { produitId: filtre.produitId });
    if (filtre.type) qb.andWhere('m.type = :type', { type: filtre.type });
    if (filtre.from) qb.andWhere('m.date >= :from', { from: debutDeJournee(filtre.from) });
    if (filtre.to) qb.andWhere('m.date <= :to', { to: finDeJournee(filtre.to) });

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }
}
