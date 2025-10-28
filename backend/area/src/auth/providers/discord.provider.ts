import axios from 'axios';
import * as qs from 'querystring';
import { OAuthProvider } from './base.provider';

export class DiscordProvider implements OAuthProvider {

    private config = {
        authorizeUrl: 'https://discord.com/oauth2/authorize',
        tokenUrl: 'https://discord.com/api/oauth2/token',
        clientId: process.env.DISCORDCLIENTID,
        clientSecret: process.env.DISCORDCLIENTSECRET,
        redirectUri: 'http://localhost:8080/auth/discord/redirect',
        scope: 'identify email bot',
        userInfoUrl: 'https://discord.com/api/users/@me'
    }

    getAuthorizationUrl(id: number): string {
        const state = Buffer.from(JSON.stringify({ userId: id })).toString('base64');
        return this.config.authorizeUrl + '?' + qs.stringify({
            client_id: this.config.clientId,
            redirect_uri: this.config.redirectUri,
            response_type: 'code',
            scope: this.config.scope,
            prompt: 'consent',
            permissions: 68608,
            state
        });
    }

    async getToken(code: string): Promise<{ accessToken: string; refreshToken?: string; expiresAt?: Date }> {
        const data = qs.stringify({
            client_id: this.config.clientId,
            client_secret: this.config.clientSecret,
            grant_type: 'authorization_code',
            code,
            redirect_uri: this.config.redirectUri,
            scope: this.config.scope,
        });
        const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
        const res = await axios.post(this.config.tokenUrl, data, { headers });
        return {
            accessToken: res.data.access_token,
            refreshToken: res.data.refresh_token ?? null,
            expiresAt: res.data.expires_in
                ? new Date(Date.now() + res.data.expires_in * 1000)
                : undefined,
        };
    }

    async getUserInfo(accessToken: string) {
        const res = await axios.get(this.config.userInfoUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        console.log('Discord user info:', res.data);
        return res.data.id;
    }
}