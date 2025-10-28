import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OAuthToken } from '../entity/oauth-token.entity';
import { User } from '../entity/user.entity';

@Injectable()
export class TokenService {
    constructor(
        @InjectRepository(OAuthToken)
        private readonly tokenRepo: Repository<OAuthToken>,
    ) {}

    async saveToken(user: User, provider: string, accessToken: string, refreshToken?: string, expiresAt?: Date | null, idProvider?: string): Promise<OAuthToken> {
        let token = await this.tokenRepo.findOne({ where: { user: { id: user.id }, provider } });
        if (token) {
            token.accessToken = accessToken;
            token.refreshToken = refreshToken ?? token.refreshToken;
            token.expiresAt = expiresAt ?? token.expiresAt;
        } else {
            token = this.tokenRepo.create({ user, provider, accessToken, refreshToken, expiresAt, idProvider  });
        }
        return await this.tokenRepo.save(token);
    }

    async getToken(userId: number, provider: string): Promise<OAuthToken | null> {
        return await this.tokenRepo.findOne({ where: { user: { id: userId }, provider } });
    }
}