import { Injectable } from '@nestjs/common';
import { GoogleProvider } from './providers/google.provider';
import { SpotifyProvider } from './providers/spotify.provider';
import { DiscordProvider } from './providers/discord.provider';
import { OAuthProvider } from './providers/base.provider';
import { UserService } from 'src/user/user.service';
import { TokenService } from './token.service';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { User } from 'src/entity/user.entity';
import { NotionProvider } from './providers/notion.provider';
import { GitHubProvider } from './providers/github.provider';

@Injectable()
export class AuthService {
    constructor(
        private readonly userRepo: UserService,
        private readonly tokenRepo: TokenService,
    ) {}

    private providers: Record<string, OAuthProvider> = {
        google: new GoogleProvider(),
        spotify: new SpotifyProvider(),
        discord: new DiscordProvider(),
        notion: new NotionProvider(),
        github: new GitHubProvider(),
    };

    getProvider(provider: string): OAuthProvider {
        const p = this.providers[provider];
        if (!p) throw new Error('Unknown provider: ' + provider);
        return p;
    }

    async saveOAuthUser(
        provider: string,
        userInfo: User,
        accessToken: string,
        refreshToken?: string,
        expiresAt?: Date | null,
        idProvider?: string,
    ): Promise<any> {
        let user = await this.userRepo.findOneByEmail(userInfo.email);
        if (!user) {
            user = await this.userRepo.create({ name: userInfo.name, email: userInfo.email });
        }
        await this.tokenRepo.saveToken(user, provider, accessToken, refreshToken, expiresAt, idProvider);
        return user;
    }

    async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    generateJwt(user: { id: number; email: string; name?: string }): string {
        const payload = { sub: user.id, email: user.email, name: user.name };
        const secret = process.env.JWT_SECRET || 'default_secret';
        const expiresIn = '1d';
        return jwt.sign(payload, secret, { expiresIn });
    }

}
