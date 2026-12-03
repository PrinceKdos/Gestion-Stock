import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { LogsService } from './logs.service';

const METHODES_JOURNALISEES = ['POST', 'PATCH', 'PUT', 'DELETE'];

// Premier segment de l'URL -> nom de l'entité dans le journal
const ENTITES: Record<string, string> = {
  users: 'UTILISATEUR',
  categories: 'CATEGORIE',
  products: 'PRODUIT',
  stock: 'MOUVEMENT_STOCK',
};

const CHAMPS_SENSIBLES = ['password', 'motDePasseHash'];

// Intercepteur global (cours 14.a) : après chaque action réussie d'un utilisateur
// connecté, il écrit une ligne dans le journal. Rien à répéter dans les services (RL2).
@Injectable()
export class LogsInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LogsInterceptor.name);

  constructor(private readonly logs: LogsService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<any> {
    const req = ctx.switchToHttp().getRequest();
    if (!METHODES_JOURNALISEES.includes(req.method)) return next.handle();

    // tap() ne s'exécute que si la requête a réussi (pas d'erreur 4xx/5xx)
    return next.handle().pipe(
      tap((reponse) => {
        void this.journaliser(req, reponse);
      }),
    );
  }

  private async journaliser(req: any, reponse: any) {
    try {
      if (!req.user) return; // route publique (ex. login : journalisé par AuthService)

      const segment = String(req.originalUrl).split('?')[0].split('/').filter(Boolean)[0] ?? '';
      const entite = ENTITES[segment] ?? segment.toUpperCase();

      // Action : CREATION / MODIFICATION / SUPPRESSION, ou ENTREE_STOCK / SORTIE_STOCK
      let action = 'CREATION';
      if (req.method === 'PATCH' || req.method === 'PUT') action = 'MODIFICATION';
      if (req.method === 'DELETE') action = 'SUPPRESSION';
      if (segment === 'stock' && req.body?.type) action = `${req.body.type}_STOCK`;

      // RL3 : on retire les champs sensibles avant d'écrire les détails
      const corps = { ...(req.body ?? {}) };
      CHAMPS_SENSIBLES.forEach((champ) => delete corps[champ]);
      const details = Object.keys(corps).length
        ? JSON.stringify(corps).slice(0, 2000)
        : null;

      const entiteId = Number(reponse?.id ?? req.params?.id) || null;

      await this.logs.enregistrer({
        action,
        entite,
        entiteId,
        details,
        utilisateurId: req.user.id,
      });
    } catch (erreur) {
      // Une panne du journal ne doit jamais faire échouer l'action de l'utilisateur
      this.logger.error(`Écriture du log impossible : ${erreur}`);
    }
  }
}
