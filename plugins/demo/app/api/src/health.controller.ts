import type { Health } from '@demo/contract';
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  read(): Health {
    return { status: 'ok' };
  }
}
