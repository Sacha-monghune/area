export interface OAuthProvider {
    getAuthorizationUrl(id: number): string;
    getToken(code: string): Promise<{ accessToken: string; refreshToken?: string; expiresAt?: Date }>;
    getUserInfo(accessToken: string): Promise<any>;
    getUserByProviderId?(idProvider: string): Promise<any>;
}
