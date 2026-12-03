import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from './log.entity';
import { FiltreLogsDto } from './dto/filtre-logs.dto';
import { debutDeJournee, finDeJournee } from '../common/date.util';

export interface NouveauLog {
  action: string;
  entite: string;
  entiteId?: number | null;
  details?: string | null;
  utilisateurId: number;
}

// RL1 : le journal est en écriture seule. Ce service n'a volontairement
// AUCUNE méthode de modification ni de suppression.
@Injectable()
export class LogsService {
  constructor(@InjectRepository(Log) private readonly repo: Repository<Log>) {}

  enregistrer(log: NouveauLog) {
    return this.repo.save(
      this.repo.create({
        action: log.action,
        entite: log.entite,
        entiteId: log.entiteId ?? null,
        details: log.details ?? null,
        utilisateur: { id: log.utilisateurId },
      }),
    );
  }

  // Consultation (Propriétaire uniquement, voir le contrôleur)
  async findAll(filtre: FiltreLogsDto) {
    const page = filtre.page ?? 1;
    const limit = filtre.limit ?? 50;

    const qb = this.repo
      .createQueryBuilder('l')
      .leftJoin('l.utilisateur', 'u')
      .addSelect(['u.id', 'u.nom', 'u.role'])
      .orderBy('l.date', 'DESC')
      .addOrderBy('l.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (filtre.action) qb.andWhere('l.action = :action', { action: filtre.action });
    if (filtre.entite) qb.andWhere('l.entite = :entite', { entite: filtre.entite });
    if (filtre.utilisateurId) qb.andWhere('u.id = :uid', { uid: filtre.utilisateurId });
    if (filtre.from) qb.andWhere('l.date >= :from', { from: debutDeJournee(filtre.from) });
    if (filtre.to) qb.andWhere('l.date <= :to', { to: finDeJournee(filtre.to) });

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }
}
