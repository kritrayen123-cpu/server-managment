import { Test, TestingModule } from '@nestjs/testing';
import { ConfigFileService } from './config-file.service';

describe('ConfigFileService', () => {
  let service: ConfigFileService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConfigFileService],
    }).compile();

    service = module.get<ConfigFileService>(ConfigFileService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
