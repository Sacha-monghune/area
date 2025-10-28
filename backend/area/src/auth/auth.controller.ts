import { Body, Controller, Get, HttpStatus, Param, Post, Query, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';
import { UserService } from 'src/user/user.service';
import * as bcrypt from 'bcryptjs';
import { InjectRepository } from '@nestjs/typeorm';
import { OAuthToken } from 'src/entity/oauth-token.entity';
import { Repository } from 'typeorm';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly userService: UserService,
        @InjectRepository(OAuthToken)
        private readonly oauthRepo: Repository<OAuthToken>,
    ) {}

    @Get(':service/login/:id')
    redirectToProvider(@Param('service') service: string, @Param('id') id: number, @Res() res: Response) {
        const provider = this.authService.getProvider(service)

        if (!provider) {
            return res.status(400).send('Unknown provider');
        }
        const url = provider.getAuthorizationUrl(id)
        res.redirect(url);
    }

    @Get(':service/redirect')
    async handleCallback(
        @Param('service') service: string,
        @Query('code') code: string,
        @Query('state') state: string,
        @Res() res: Response,
    ) {
        try {
            const provider = this.authService.getProvider(service)

            if (!provider) {
                return res.status(400).send('Unknown provider');
            }

            const { accessToken, refreshToken, expiresAt } = await provider.getToken(code)

            const decodedState = JSON.parse(Buffer.from(state as string, 'base64').toString());
            const userId = decodedState.userId;
            const user = await this.userService.findOneById(userId);
            if (!user) return res.status(404).send('User not found');
            const idProvider = await provider.getUserInfo(accessToken);
            console.log('user =>', user);
            await this.authService.saveOAuthUser(service, user, accessToken, refreshToken, expiresAt, idProvider as string);

            return res.send('Authentication successful! You can close this window.');
        } catch (err) {
            console.error(err);
            res.status(500).send('Authentication failed: ' + err.message);
        }
    }

    @Post('signup')
    async signup(
        @Body() body: { email: string; name: string; password: string },
        @Res() res: Response,
    ) {
        try {
            const { email, name, password } = body;

            const existingUser = await this.userService.findOneByEmail(email);
            if (existingUser) {
                return res.status(HttpStatus.BAD_REQUEST).json({ message: 'Email already in use' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const user = await this.userService.create({
                email,
                name,
                password: hashedPassword,
            });

            return res.status(HttpStatus.CREATED).json({ message: 'User created', userId: user.id });
        } catch (err) {
            console.error(err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: err.message });
        }
    }

    @Post('login')
    async login(
        @Body() body: { email: string; password: string },
        @Res() res: Response,
    ) {
        try {
            const { email, password } = body;

            const user = await this.userService.findOneByEmail(email);
            if (!user) {
                return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Invalid credentials' });
            }

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(HttpStatus.UNAUTHORIZED).json({ message: 'Invalid credentials' });
            }

            const token = await this.authService.generateJwt(user);

            res.cookie("accessToken", token, {
                httpOnly: true,
                secure: false,
                sameSite: "lax",
                maxAge: 1000 * 60 * 60 * 24,
            });
            return res.status(HttpStatus.OK).json({ message: 'Login successful', token });
        } catch (err) {
            console.error(err);
            return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: err.message });
        }
    }

    @Get('user/:provider/:providerId')
    async getUserByProviderId(@Param('providerId') providerId: string, @Param('provider') provider: string) {
        const token = await this.oauthRepo.findOne({
            where: { provider: provider, idProvider: providerId },
            relations: ['user'],
        });

        if (!token) return null;

        console.log('token =>', token.user.id);

        // Renvoie l'userId et d'autres infos utiles (comme la base Notion si besoin)
        return token.user.id;
    }
}