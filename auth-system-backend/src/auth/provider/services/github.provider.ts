import { BaseOAuthService } from './base-oauth.service';
import { TypeProviderOptions } from './types/provider.options.types';
import { TypeUserInfo } from './types/user-info.types';

/**
 * The GithubProfile interface represents the structure of the user profile data returned by the GitHub API.
 * @param id - The unique identifier for the user.
 * @param login - The username of the user.
 * @param node_id - The node ID of the user.
 * @param avatar_url - The URL of the user's avatar image.
 * @param gravatar_id - The Gravatar ID of the user (if any).
 * @param url - The API URL for the user.
 * @param html_url - The HTML URL for the user's GitHub profile.
 * @param type - The type of user (e.g., "User" or "Organization").
 * @param site_admin - Indicates if the user is a site administrator.
 * @param name - The full name of the user (if provided).
 * @param company - The company associated with the user (if provided).
 * @param blog - The blog URL of the user (if provided).
 * @param location - The location of the user (if provided).
 * @param email - The email address of the user (if provided).
 * @param hireable - Indicates if the user is available for hire (if provided).
 * @param bio - The biography of the user (if provided).
 * @param twitter_username - The Twitter username of the user (if provided).
 * @param public_repos - The number of public repositories owned by the user.
 * @param public_gists - The number of public gists owned by the user.
 * @param followers - The number of followers the user has.
 * @param following - The number of users the user is following.
 * @param created_at - The date and time when the user account was created.
 * @param updated_at - The date and time when the user profile was last updated.
 */
interface GithubProfile extends Record<string, any> {
    id: number;
    login: string;
    node_id: string;
    avatar_url: string;
    gravatar_id: string | null;
    url: string;
    html_url: string;
    type: string;
    site_admin: boolean;
    name: string | null;
    company: string | null;
    blog: string | null;
    location: string | null;
    email: string | null;
    hireable: boolean | null;
    bio: string | null;
    twitter_username: string | null;
    public_repos: number;
    public_gists: number;
    followers: number;
    following: number;
    created_at: string;
    updated_at: string;
}

/**
 * The GithubProvider class extends the BaseOAuthService class and provides functionality specific to GitHub authentication.
 * It uses the GitHub OAuth endpoints for authorization, access token retrieval, and user profile information.
 */
export class GithubProvider extends BaseOAuthService {
    constructor(options: TypeProviderOptions) {
        super({
            name: 'github',
            authorize_url: 'https://github.com/login/oauth/authorize',
            access_url: 'https://github.com/login/oauth/access_token',
            profile_url: 'https://api.github.com/user',
            scopes: options.scopes,
            client_id: options.client_id,
            client_secret: options.client_secret
        });
    }

    /**
     * This method extracts user information from the GitHub profile data and maps it to the TypeUserInfo structure.
     * @param data - The GitHub profile data.
     * @returns The mapped user information.
     */
    public async extractUserInfo(data: GithubProfile): Promise<TypeUserInfo> {
        return super.extractUserInfo({
            id: String(data.id),
            email: data.email ?? `${data.id}+${data.login}@users.noreply.github.com`,
            name: data.name ?? data.login,
            picture: data.avatar_url
        });
    }
}
