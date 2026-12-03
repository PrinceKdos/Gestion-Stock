import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produit } from './produit.entity';
import { Categorie } from '../categories/categorie.entity';
import { MouvementStock } from '../stock/mouvement-stock.entity';
import { Alerte } from '../stock/alerte.entity';
import { AlertesService } from '../stock/alertes.service';
import { CreateProduitDto } from './dto/create-produit.dto';
import { UpdateProduitDto } from './dto/update-produit.dto';
import { FiltreProduitsDto } from './dto/filtre-produits.dto';

@Injectable()
export class ProductsService {
  constructor(  // StockModule exporte AlertesService (resynchronisation des alertes après modification d'un produit)

    @InjectRepository(Produit) private readonly repo: Repository<Produit>,
    @InjectRepository(Categorie) private readonly categories: Repository<Categorie>,
    @InjectRepository(MouvementStock) private readonly mouvements: Repository<MouvementStock>,
    @InjectRepository(Alerte) private readonly alertes: Repository<Alerte>,
    private readonly alertesService: AlertesService,
  ) {}

  // Cas d'utilisation « Consulter le stock » : liste avec filtres
  async findAll(filtre: FiltreProduitsDto) {
    const qb = this.repo
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.categorie', 'c')
      .orderBy('p.nom', 'ASC');

    if (filtre.categorieId) {
      qb.andWhere('c.id = :categorieId', { categorieId: filtre.categorieId });
    }
    if (filtre.recherche) {
      qb.andWhere('(p.nom LIKE :q OR p.reference LIKE :q)', { q: `%${filtre.recherche}%` });
    }
    if (filtre.enAlerte === true) qb.andWhere('p.quantiteStock <= p.seuilAlerte');
    if (filtre.enAlerte === false) qb.andWhere('p.quantiteStock > p.seuilAlerte');

    const produits = await qb.getMany();
    return produits.map((p) => this.avecIndicateur(p));
  }

  async findOne(id: number) {
    const produit = await this.repo.findOne({
      where: { id },
      relations: { categorie: true },
    });
    if (!produit) throw new NotFoundException('Produit introuvable');
    return this.avecIndicateur(produit);
  }

  async create(dto: CreateProduitDto) {
    const categorie = await this.categories.findOne({ where: { id: dto.categorieId } });
    if (!categorie) throw new NotFoundException('Catégorie introuvable');

    let reference = dto.reference;
    if (!reference || reference.trim() === '') {
      const prefix = categorie.nom
        ? categorie.nom.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'PRD')
        : 'PRD';
      const cleanPrefix = prefix.padEnd(3, 'X').substring(0, 3);
      
      let compteur = 1;
      do {
        reference = `${cleanPrefix}-${String(compteur).padStart(3, '0')}`;
        compteur++;
      } while (await this.repo.findOne({ where: { reference } }));
    } else {
      await this.verifierReferenceLibre(reference);
    }

    const produit = await this.repo.save(
      this.repo.create({
        reference,
        nom: dto.nom,
        prix: dto.prix,
        seuilAlerte: dto.seuilAlerte ?? 0,
        categorie: { id: dto.categorieId },
      }),
    );
    // Stock 0 : si le seuil vaut 0 aussi, le produit est déjà "en alerte"
    await this.alertesService.synchroniser(this.repo.manager, produit);
    return this.findOne(produit.id);
  }

  async update(id: number, dto: UpdateProduitDto) {
    const produit = await this.repo.findOne({ where: { id } });
    if (!produit) throw new NotFoundException('Produit introuvable');

    if (dto.reference && dto.reference !== produit.reference) {
      await this.verifierReferenceLibre(dto.reference);
      produit.reference = dto.reference;
    }
    if (dto.categorieId) {
      await this.verifierCategorie(dto.categorieId);
      produit.categorie = { id: dto.categorieId } as Categorie;
    }
    if (dto.nom !== undefined) produit.nom = dto.nom;
    if (dto.prix !== undefined) produit.prix = dto.prix;
    if (dto.seuilAlerte !== undefined) produit.seuilAlerte = dto.seuilAlerte;

    await this.repo.save(produit);
    // Le seuil a pu changer : on remet les alertes en cohérence (RG8 / RG9)
    await this.alertesService.synchroniser(this.repo.manager, produit);
    return this.findOne(id);
  }

  // Un produit qui a déjà un historique ne peut pas être supprimé (traçabilité, RG7)
  async remove(id: number) {
    const produit = await this.repo.findOne({ where: { id } });
    if (!produit) throw new NotFoundException('Produit introuvable');

    const nbMouvements = await this.mouvements.count({ where: { produit: { id } } });
    if (nbMouvements > 0) {
      throw new ConflictException(
        'Suppression impossible : ce produit a un historique de mouvements',
      );
    }
    // Pas de mouvement : on peut retirer ses alertes puis le produit
    await this.alertes.delete({ produit: { id } });
    await this.repo.remove(produit);
    return { supprime: true };
  }

  // Ajoute "enAlerte" à la réponse JSON (la méthode estEnAlerte() n'est pas sérialisée)
  private avecIndicateur(produit: Produit) {
    return { ...produit, enAlerte: produit.estEnAlerte() };
  }

  private async verifierReferenceLibre(reference: string) {
    if (await this.repo.findOne({ where: { reference } })) {
      throw new ConflictException('Cette référence existe déjà (RG3)');
    }
  }

  private async verifierCategorie(categorieId: number) {
    if (!(await this.categories.findOne({ where: { id: categorieId } }))) {
      throw new NotFoundException('Catégorie introuvable');
    }
  }
}
