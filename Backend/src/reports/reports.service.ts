import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produit } from '../products/produit.entity';
import { MouvementStock } from '../stock/mouvement-stock.entity';
import { PeriodeDto } from '../common/dto/filtre.dto';
import { TypeMouvement } from '../common/enums';
import { debutDeJournee, finDeJournee } from '../common/date.util';

const arrondir = (n: number) => Math.round(n * 100) / 100;

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Produit) private readonly produits: Repository<Produit>,
    @InjectRepository(MouvementStock) private readonly mouvements: Repository<MouvementStock>,
  ) {}

  // Rapport 1 : état du stock (valeur totale, par catégorie, produits en alerte)
  async stock() {
    const produits = await this.produits.find({
      relations: { categorie: true },
      order: { nom: 'ASC' },
    });

    // Valeur du stock = somme (quantité x prix)
    const parCategorie = new Map<number, any>();
    let valeurTotale = 0;
    let quantiteTotale = 0;

    for (const p of produits) {
      const valeur = p.quantiteStock * p.prix;
      valeurTotale += valeur;
      quantiteTotale += p.quantiteStock;

      const ligne = parCategorie.get(p.categorie.id) ?? {
        categorieId: p.categorie.id,
        categorie: p.categorie.nom,
        nombreProduits: 0,
        quantite: 0,
        valeur: 0,
      };
      ligne.nombreProduits += 1;
      ligne.quantite += p.quantiteStock;
      ligne.valeur = arrondir(ligne.valeur + valeur);
      parCategorie.set(p.categorie.id, ligne);
    }

    return {
      nombreProduits: produits.length,
      quantiteTotale,
      valeurTotale: arrondir(valeurTotale),
      parCategorie: [...parCategorie.values()],
      produitsEnAlerte: produits
        .filter((p) => p.estEnAlerte())
        .map((p) => ({
          id: p.id,
          reference: p.reference,
          nom: p.nom,
          quantiteStock: p.quantiteStock,
          seuilAlerte: p.seuilAlerte,
        })),
    };
  }

  // Rapport 2 : entrées / sorties sur une période (?from=...&to=...)
  async mouvementsParPeriode(periode: PeriodeDto) {
    const filtrer = (qb: ReturnType<Repository<MouvementStock>['createQueryBuilder']>) => {
      if (periode.from) qb.andWhere('m.date >= :from', { from: debutDeJournee(periode.from) });
      if (periode.to) qb.andWhere('m.date <= :to', { to: finDeJournee(periode.to) });
      return qb;
    };

    // Totaux par type (ENTREE / SORTIE)
    const totaux = await filtrer(
      this.mouvements
        .createQueryBuilder('m')
        .select('m.type', 'type')
        .addSelect('COUNT(*)', 'nombre')
        .addSelect('COALESCE(SUM(m.quantite), 0)', 'quantite')
        .addSelect('COALESCE(SUM(m.quantite * m.prixUnitaire), 0)', 'valeur')
        .groupBy('m.type'),
    ).getRawMany();

    // Détail par produit
    const detail = await filtrer(
      this.mouvements
        .createQueryBuilder('m')
        .innerJoin('m.produit', 'p')
        .select('p.id', 'produitId')
        .addSelect('p.reference', 'reference')
        .addSelect('p.nom', 'nom')
        .addSelect('m.type', 'type')
        .addSelect('COALESCE(SUM(m.quantite), 0)', 'quantite')
        .groupBy('p.id')
        .addGroupBy('p.reference')
        .addGroupBy('p.nom')
        .addGroupBy('m.type'),
    ).getRawMany();

    const resume = (type: TypeMouvement) => {
      const ligne = totaux.find((t) => t.type === type);
      return {
        nombre: Number(ligne?.nombre ?? 0),
        quantite: Number(ligne?.quantite ?? 0),
        valeur: arrondir(Number(ligne?.valeur ?? 0)),
      };
    };

    // Regroupe le détail : une ligne par produit avec ses entrées et ses sorties
    const parProduit = new Map<number, any>();
    for (const d of detail) {
      const ligne = parProduit.get(d.produitId) ?? {
        produitId: d.produitId,
        reference: d.reference,
        nom: d.nom,
        entrees: 0,
        sorties: 0,
      };
      if (d.type === TypeMouvement.ENTREE) ligne.entrees = Number(d.quantite);
      else ligne.sorties = Number(d.quantite);
      parProduit.set(d.produitId, ligne);
    }

    return {
      periode: { from: periode.from ?? null, to: periode.to ?? null },
      entrees: resume(TypeMouvement.ENTREE),
      sorties: resume(TypeMouvement.SORTIE),
      parProduit: [...parProduit.values()],
    };
  }
}
