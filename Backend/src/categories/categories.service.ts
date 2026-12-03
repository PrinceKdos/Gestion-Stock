import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categorie } from './categorie.entity';
import { Produit } from '../products/produit.entity';
import { CreateCategorieDto } from './dto/create-categorie.dto';
import { UpdateCategorieDto } from './dto/update-categorie.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Categorie) private readonly repo: Repository<Categorie>,
    @InjectRepository(Produit) private readonly produits: Repository<Produit>,
  ) {}

  findAll() {
    return this.repo.find({ order: { nom: 'ASC' } });
  }

  async findOne(id: number) {
    const categorie = await this.repo.findOne({ where: { id } });
    if (!categorie) throw new NotFoundException('Catégorie introuvable');
    return categorie;
  }

  async create(dto: CreateCategorieDto) {
    await this.verifierNomLibre(dto.nom);
    return this.repo.save(this.repo.create({ nom: dto.nom }));
  }

  async update(id: number, dto: UpdateCategorieDto) {
    const categorie = await this.findOne(id);
    if (dto.nom && dto.nom !== categorie.nom) {
      await this.verifierNomLibre(dto.nom);
      categorie.nom = dto.nom;
    }
    return this.repo.save(categorie);
  }

  // RG4 : on ne supprime pas une catégorie qui contient des produits
  async remove(id: number) {
    const categorie = await this.findOne(id);
    const nbProduits = await this.produits.count({
      where: { categorie: { id } },
    });
    if (nbProduits > 0) {
      throw new ConflictException(
        `Suppression impossible : la catégorie contient ${nbProduits} produit(s)`,
      );
    }
    await this.repo.remove(categorie);
    return { supprime: true };
  }

  private async verifierNomLibre(nom: string) {
    if (await this.repo.findOne({ where: { nom } })) {
      throw new ConflictException('Une catégorie porte déjà ce nom');
    }
  }
}
