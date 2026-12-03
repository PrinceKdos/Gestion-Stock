import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Utilisateur } from './user.entity.js';
import { UsersService } from './users.service.js';

describe('UsersService initial accounts', () => {
  it('refuses to create an initial account without a configured password', async () => {
    const repository = {
      findOne: vi.fn().mockResolvedValue(null),
      create: vi.fn(),
      save: vi.fn(),
    };
    const config = {
      get: vi.fn().mockReturnValue(undefined),
    };
    const service = new UsersService(
      repository as unknown as Repository<Utilisateur>,
      config as unknown as ConfigService,
    );

    await expect(service.onModuleInit()).rejects.toThrow('ADMIN_PASSWORD');
    expect(repository.save).not.toHaveBeenCalled();
  });
});
