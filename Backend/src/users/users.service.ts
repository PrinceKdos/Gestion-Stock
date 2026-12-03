import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Utilisateur } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../common/enums';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(Utilisateur)
    private readonly repo: Repository<Utilisateur>,
    private readonly config: ConfigService,
  ) {}

  // Au démarrage : crée les comptes initiaux absents.
  async onModuleInit() {
    const comptesInitiaux = [
      {
        nom: this.config.get<string>('ADMIN_NOM', 'Administrateur'),
        email: this.config.get<string>('ADMIN_EMAIL', 'admin@stock.local'),
        passwordKey: 'ADMIN_PASSWORD',
        role: Role.ADMIN,
      },
      {
        nom: this.config.get<string>('GERANT_NOM', 'Gerant'),
        email: this.config.get<string>('GERANT_EMAIL', 'gerant@stock.local'),
        passwordKey: 'GERANT_PASSWORD',
        role: Role.GERANT,
      },
      {
        nom: this.config.get<string>('PROPRIETAIRE_NOM', 'Proprio'),
        email: this.config.get<string>('PROPRIETAIRE_EMAIL', 'proprio@stock.local'),
        passwordKey: 'PROPRIETAIRE_PASSWORD',
        role: Role.PROPRIETAIRE,
      },
    ];

    for (const compte of comptesInitiaux) {
      if (await this.repo.findOne({ where: { email: compte.email } })) continue;

      const password = this.getInitialPassword(compte.passwordKey);
      await this.repo.save(
        this.repo.create({
          nom: compte.nom,
          email: compte.email,
          motDePasseHash: await bcrypt.hash(password, 10),
          role: compte.role,
        }),
      );
      this.logger.warn(`Compte ${compte.role} créé : ${compte.email}`);
    }
  }

  private getInitialPassword(key: string): string {
    const password = this.config.get<string>(key);
    if (!password?.trim()) {
      throw new Error(`La variable d'environnement ${key} doit être définie.`);
    }
    return password;
  }

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Utilisateur introuvable');
    return user;
  }

  // Version sans exception (utilisée par la stratégie JWT)
  findOneOrNull(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  // Seule requête qui charge le hash du mot de passe (pour le login)
  findByEmailAvecMotDePasse(email: string) {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.motDePasseHash')
      .where('u.email = :email', { email })
      .getOne();
  }

  async create(dto: CreateUserDto) {
    if (await this.repo.findOne({ where: { email: dto.email } })) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
    const user = await this.repo.save(
      this.repo.create({
        nom: dto.nom,
        email: dto.email,
        role: dto.role,
        motDePasseHash: await bcrypt.hash(dto.password, 10),
      }),
    );
    return this.findOne(user.id); // relu sans le hash
  }

  async update(id: number, dto: UpdateUserDto, utilisateurConnecteId: number) {
    const user = await this.findOne(id);

    // On ne peut pas se désactiver soi-même (sinon plus d'accès Admin)
    if (dto.actif === false && id === utilisateurConnecteId) {
      throw new BadRequestException('Vous ne pouvez pas désactiver votre propre compte');
    }
    if (dto.role && id === utilisateurConnecteId && dto.role !== user.role) {
      throw new BadRequestException('Vous ne pouvez pas changer votre propre rôle');
    }
    if (dto.email && dto.email !== user.email) {
      if (await this.repo.findOne({ where: { email: dto.email } })) {
        throw new ConflictException('Cet email est déjà utilisé');
      }
      user.email = dto.email;
    }
    if (dto.nom !== undefined) user.nom = dto.nom;
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.actif !== undefined) user.actif = dto.actif;
    if (dto.password) user.motDePasseHash = await bcrypt.hash(dto.password, 10);

    await this.repo.save(user);
    return this.findOne(id);
  }
}
