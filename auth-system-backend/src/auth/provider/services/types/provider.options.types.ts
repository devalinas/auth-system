/**
 * TypeProviderOptions defines the structure of the configuration options required for an authentication provider.
 * @property {string[]} scopes - An array of scopes that specify the permissions requested by the provider.
 * @property {string} client_id - The client ID provided by the authentication provider.
 * @property {string} client_secret - The client secret provided by the authentication provider.
 */
export type TypeProviderOptions = {
    scopes: string[];
    client_id: string;
    client_secret: string;
}