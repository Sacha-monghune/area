import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '../entity/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OAuthToken } from 'src/entity/oauth-token.entity';
import { TokenService } from 'src/auth/token.service';

@Module({
  imports: [
      TypeOrmModule.forFeature([User, OAuthToken]),
  ],
  controllers: [],
  exports: [UserService, TokenService],
  providers: [UserService, TokenService]
})
export class UserModule {}
