import axios from 'axios';
import * as qs from 'querystring';
import { OAuthProvider } from './base.provider';

export class NotionProvider implements OAuthProvider {
    private config = {
        authorizeUrl: 'https://api.notion.com/v1/oauth/authorize',
        tokenUrl: 'https://api.notion.com/v1/oauth/token',
        clientId: '278d872b-594c-8014-8f3d-0037d5888c8a',
        clientSecret: 'secret_fcWqS6tiN09lZG1XOGwY5X8rm3hrFHJG6mj4k7j85jW',
        redirectUri: 'http://localhost:8080/auth/notion/redirect',
        scope: 'databases.read databases.write pages.write',
        userInfoUrl: 'https://api.notion.com/v1/users/me',
    };

    getAuthorizationUrl(id: number): string {
        const state = Buffer.from(JSON.stringify({ userId: id })).toString('base64');
        const params = qs.stringify({
            client_id: this.config.clientId,
            response_type: 'code',
            redirect_uri: this.config.redirectUri,
            state,
        });
        return `${this.config.authorizeUrl}?${params}`;
    }



    async getToken(code: string) {
        const authHeader = Buffer.from(
            `${this.config.clientId}:${this.config.clientSecret}`,
        ).toString('base64');

        try {
            const res = await axios.post(
                this.config.tokenUrl,
                {
                    grant_type: 'authorization_code',
                    code,
                    redirect_uri: this.config.redirectUri,
                },
                {
                    headers: {
                        Authorization: `Basic ${authHeader}`,
                        'Content-Type': 'application/json',
                    },
                },
            );

            console.log('Notion Token Response =>', res.data);

            return {
                accessToken: res.data.access_token,
                refreshToken: res.data.refresh_token,
                expiresAt: undefined,
                workspaceId: res.data.workspace_id,
                workspaceName: res.data.workspace_name,
            };
        } catch (err) {
            console.error('Erreur lors de la récupération du token Notion:', err.response?.data || err.message);
            throw err;
        }
    }

    async getUserInfo(accessToken: string) {
        try {
            const res = await axios.get(this.config.userInfoUrl, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            return res.data
        } catch (err) {
            console.error('Erreur lors de la récupération des infos Notion:', err.response?.data || err.message);
            throw err;
        }
    }
}
