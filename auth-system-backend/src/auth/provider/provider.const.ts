import { FactoryProvider, ModuleMetadata } from "@nestjs/common";
import { BaseOAuthService } from "./services/base-oauth.service";

/**
 * The ProviderOptionsSymbol is a unique symbol used for dependency injection of provider options.
 */
export const ProviderOptionsSymbol = Symbol();

/**
 * TypeOptions defines the structure of the options required for configuring the authentication provider.
 * @property {string} baseUrl - The base URL for the authentication provider.
 * @property {BaseOAuthService[]} services - An array of BaseOAuthService instances used for authentication.
 */
export type TypeOptions = {
    baseUrl: string;
    services: BaseOAuthService[];
}

/**
 * TypeAsyncOptions defines the structure for asynchronous configuration of the authentication provider.
 * It extends the ModuleMetadata and FactoryProvider types to allow for dynamic configuration.
 * @property {Pick<ModuleMetadata, 'imports'>} imports - The modules to import for the provider.
 * @property {Pick<FactoryProvider<TypeOptions>, 'useFactory' | 'inject'>} useFactory - A factory function to create the provider options, along with any dependencies to inject.
 */
export type TypeAsyncOptions = Pick<ModuleMetadata, 'imports'> & 
    Pick<FactoryProvider<TypeOptions>, 'useFactory' | 'inject'> 
