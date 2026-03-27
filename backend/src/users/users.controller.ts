import { Controller, Get, NotFoundException, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import type { RequestUser } from '@backend/auth/strategies/jwt.strategy';

interface SafeUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  async getMe(@Req() req: { user: RequestUser }): Promise<SafeUser> {
    const user = await this.usersService.findById(req.user.userId);
    if (!user) throw new NotFoundException('Користувача не знайдено');
    const { passwordHash: _pw, createdAt: _ca, updatedAt: _ua, ...safe } = user;
    return safe;
  }
}
