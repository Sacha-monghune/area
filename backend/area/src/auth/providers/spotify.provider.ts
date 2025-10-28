import axios from 'axios';
import * as qs from 'querystring';
import { OAuthProvider } from './base.provider';

export class SpotifyProvider implements OAuthProvider {
    private config = {
        authorizeUrl: 'https://accounts.spotify.com/authorize',
        tokenUrl: 'https://accounts.spotify.com/api/token',
        clientId: process.env.SPOTIFYCLIENTID,
        clientSecret: process.env.SPOTIFYCLIENTSECRET,
        redirectUri: 'http://127.0.0.1:8080/auth/spotify/redirect',
        scope: 'user-read-email user-library-read',
        userInfoUrl: 'https://api.spotify.com/v1/me'
    };

    getAuthorizationUrl(id: number): string {
        const state = Buffer.from(JSON.stringify({ userId: id })).toString('base64');
        return (
            this.config.authorizeUrl +
            '?' +
            qs.stringify({
                client_id: this.config.clientId,
                response_type: 'code',
                redirect_uri: this.config.redirectUri,
                scope: this.config.scope,
                state
            })
        );
    }

    async getToken(code: string): Promise<{
        accessToken: string;
        refreshToken?: string;
        expiresAt?: Date;
    }> {
        const data = qs.stringify({
            code,
            redirect_uri: this.config.redirectUri,
            grant_type: 'authorization_code',
        });

        const authHeader = Buffer.from(
            `${this.config.clientId}:${this.config.clientSecret}`,
        ).toString('base64');

        const res = await axios.post(this.config.tokenUrl, data, {
            headers: {
                Authorization: `Basic ${authHeader}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });

        return {
            accessToken: res.data.access_token,
            refreshToken: res.data.refresh_token,
            expiresAt: res.data.expires_in
                ? new Date(Date.now() + res.data.expires_in * 1000)
                : undefined,
        };
    }

    async getUserInfo(accessToken: string): Promise<any> {
        const res = await axios.get(this.config.userInfoUrl, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        return res.data;
    }

    async refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string;
        expiresAt?: Date;
    }> {
        const data = qs.stringify({
            refresh_token: refreshToken,
            grant_type: 'refresh_token',
        });

        const authHeader = Buffer.from(
            `${this.config.clientId}:${this.config.clientSecret}`,
        ).toString('base64');

        const res = await axios.post(this.config.tokenUrl, data, {
            headers: {
                Authorization: `Basic ${authHeader}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
        });

        return {
            accessToken: res.data.access_token,
            expiresAt: res.data.expires_in
                ? new Date(Date.now() + res.data.expires_in * 1000)
                : undefined,
        };
    }

    async getLikedTracks(accessToken: string): Promise<any[]> {
        const res = await axios.get('https://api.spotify.com/v1/me/tracks?limit=50', {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        return res.data.items.map((item: any) => ({
            name: item.track.name,
            artist: item.track.artists.map((a: any) => a.name).join(', '),
            album: item.track.album.name,
            url: item.track.external_urls.spotify,
        }));
    }
}
