import axios from 'axios';
import * as qs from 'querystring';
import { OAuthProvider } from './base.provider';

export class GitHubProvider implements OAuthProvider {
    private config = {
        authorizeUrl: 'https://github.com/login/oauth/authorize',
        tokenUrl: 'https://github.com/login/oauth/access_token',
        clientId: 'Ov23li806iKoRr2od46S',
        clientSecret: 'a4c453e0a661239e7b1740e9b128a996d1a7f529',
        redirectUri: 'http://localhost:8080/auth/github/redirect',
        scope: 'read:user user:email repo',
        userInfoUrl: 'https://api.github.com/user',
        userEmailUrl: 'https://api.github.com/user/emails',
    };

    getAuthorizationUrl(id: number): string {
        const state = Buffer.from(JSON.stringify({ userId: id })).toString('base64');
        return this.config.authorizeUrl + '?' + qs.stringify({
            client_id: this.config.clientId,
            redirect_uri: this.config.redirectUri,
            scope: this.config.scope,
            state,
            allow_signup: true,
        });
    }

    async getToken(code: string): Promise<{ accessToken: string; refreshToken?: string; expiresAt?: Date }> {
        const data = {
            client_id: this.config.clientId,
            client_secret: this.config.clientSecret,
            code,
            redirect_uri: this.config.redirectUri,
        };

        const res = await axios.post(this.config.tokenUrl, data, {
            headers: { Accept: 'application/json' },
        });

        console.log('GitHub Token Response =>', res.data);

        return {
            accessToken: res.data.access_token,
            refreshToken: undefined,
            expiresAt: undefined,
        };
    }

    async getUserInfo(accessToken: string) {
        console.log('GitHub Access Token =>', accessToken);

        const headers = { Authorization: `Bearer ${accessToken}` };

        const res = await axios.get(this.config.userInfoUrl, { headers });
        // const emailRes = await axios.get(this.config.userEmailUrl, { headers });

        // const primaryEmail = emailRes.data.find((e: any) => e.primary)?.email;

        return res.data
    }
}
