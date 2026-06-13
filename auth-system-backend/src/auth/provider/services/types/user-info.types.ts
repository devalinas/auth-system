/**
 * TypeUserInfo is a type that represents the user information returned by an authentication provider.
 * @property {string} id - The unique identifier of the user.
 * @property {string} picture - The URL of the user's profile picture.
 * @property {string} name - The name of the user.
 * @property {string} email - The email address of the user.
 * @property {string | null} [access_token] - The access token provided by the authentication provider (optional).
 * @property {string} [refresh_token] - The refresh token provided by the authentication provider (optional).
 * @property {number} [expires_at] - The expiration time of the access token in milliseconds since the epoch (optional).
 * @property {string} provider - The name of the authentication provider.
 */
export type TypeUserInfo = {
    id: string;
    picture: string;
    name: string;
    email: string;
    access_token?: string | null;
    refresh_token?: string;
    expires_at?: number;
    provider: string;
}