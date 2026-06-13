/**
 * TypeBaseProviderOptions defines the structure of the configuration options required for a base authentication provider.
 * @property {string} name - The name of the authentication provider.
 * @property {string} authorize_url - The URL to which users will be redirected for authorization.
 * @property {string} access_url - The URL used to exchange authorization codes for access tokens.
 * @property {string} profile_url - The URL used to retrieve the user's profile information.
 * @property {string[]} scopes - An array of scopes that specify the permissions requested by the provider.
 * @property {string} client_id - The client ID provided by the authentication provider.
 * @property {string} client_secret - The client secret provided by the authentication provider.
 */
export type TypeBaseProviderOptions = {
    name: string;
    authorize_url: string;
    access_url: string;
    profile_url: string;
    scopes: string[];
    client_id: string;
    client_secret: string;
}