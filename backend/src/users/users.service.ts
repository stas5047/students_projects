import { Injectable } from '@nestjs/common';
import { PrismaService } from '@backend/prisma/prisma.service';
import type { User } from '@backend/generated/prisma/client';
import type { RoleEnum } from '@backend/auth/dto/register.dto';

interface CreateUserInput {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: RoleEnum;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async create(input: CreateUserInput): Promise<User> {
    return this.prisma.user.create({ data: input });
  }
}
