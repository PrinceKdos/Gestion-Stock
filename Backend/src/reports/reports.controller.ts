import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { PeriodeDto } from '../common/dto/filtre.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';

// Cas d'utilisation « Consulter les rapports » : Propriétaire uniquement
@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PROPRIETAIRE)
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('stock')
  stock() {
    return this.reports.stock();
  }

  @Get('mouvements')
  mouvements(@Query() periode: PeriodeDto) {
    return this.reports.mouvementsParPeriode(periode);
  }
}
