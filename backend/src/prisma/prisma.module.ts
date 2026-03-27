import { Global, Module } from '@nestjs/common';
import { PrismaService } from '@backend/prisma/prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
