import axios from 'axios';
import * as qs from 'querystring';
import { OAuthProvider } from './base.provider';

export class GoogleProvider implements OAuthProvider {
    private config = {
        authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenUrl: 'https://oauth2.googleapis.com/token',
        clientId : '169593438656-8bjojgujti4r600vutebgo54jm1ln0u7.apps.googleusercontent.com',
        clientSecret : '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',
        redirectUri : 'http://localhost:8080/auth/google/redirect',
        scope: 'https://www.googleapis.com/auth/spreadsheets profile email https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile',
        userInfoUrl: 'https://www.googleapis.com/oauth2/v3/userinfo',
    };

    getAuthorizationUrl(id: number): string {
        const state = Buffer.from(JSON.stringify({ userId: id })).toString('base64');
        return this.config.authorizeUrl + '?' + qs.stringify({
            client_id: this.config.clientId,
            redirect_uri: this.config.redirectUri,
            response_type: 'code',
            scope: this.config.scope,
            state
        });
    }

    async getToken(code: string) {
        const data = qs.stringify({
            code,
            client_id: this.config.clientId,
            client_secret: this.config.clientSecret,
            redirect_uri: this.config.redirectUri,
            grant_type: 'authorization_code',
        });

        const res = await axios.post(this.config.tokenUrl, data, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        console.log('Google Token Response =>', res.data);
        return {
            accessToken: res.data.access_token,
            refreshToken: res.data.refresh_token,
            expiresAt: new Date(Date.now() + res.data.expires_in * 1000),
        };
    }

    async getUserInfo(accessToken: string) {
        console.log('Access Token =>', accessToken);
        const res = await axios.get(this.config.userInfoUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        return res.data;
    }
}
