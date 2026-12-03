import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { FiltreLogsDto } from './dto/filtre-logs.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums';

// Le journal est visible UNIQUEMENT par le Propriétaire.
// Aucune route POST/PATCH/DELETE : on ne peut ni modifier ni effacer le journal (RL1).
@Controller('logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PROPRIETAIRE)
export class LogsController {
  constructor(private readonly logs: LogsService) {}

  @Get()
  findAll(@Query() filtre: FiltreLogsDto) {
    return this.logs.findAll(filtre);
  }
}
