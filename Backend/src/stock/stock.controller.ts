import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { StockService } from './stock.service';
import { AlertesService } from './alertes.service';
import { CreateMouvementDto } from './dto/create-mouvement.dto';
import { FiltreMouvementsDto } from './dto/filtre-mouvements.dto';
import { FiltreAlertesDto } from './dto/filtre-alertes.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums';
import { Utilisateur } from '../users/user.entity';

@Controller('stock')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StockController {
  constructor(
    private readonly stock: StockService,
    private readonly alertes: AlertesService,
  ) {}

  // Gérant (et Propriétaire) : enregistrer une entrée ou une sortie
  @Post('mouvements')
  @Roles(Role.GERANT)
  creer(@Body() dto: CreateMouvementDto, @CurrentUser() user: Utilisateur) {
    return this.stock.enregistrerMouvement(dto, user.id);
  }

  // Propriétaire uniquement : historique des mouvements
  @Get('mouvements')
  @Roles(Role.PROPRIETAIRE)
  historique(@Query() filtre: FiltreMouvementsDto) {
    return this.stock.historique(filtre);
  }

  // Propriétaire uniquement : alertes de stock bas
  @Get('alertes')
  @Roles(Role.PROPRIETAIRE)
  alertesStock(@Query() filtre: FiltreAlertesDto) {
    return this.alertes.findAll(filtre);
  }
}
