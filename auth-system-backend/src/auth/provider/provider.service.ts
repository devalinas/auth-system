import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ProviderOptionsSymbol, TypeOptions } from './provider.const';
import { BaseOAuthService } from './services/base-oauth.service';

/**
 * ProviderService is responsible for managing OAuth - the authentication providers configured in the application.
 */
@Injectable()
export class ProviderService implements OnModuleInit {
    constructor(@Inject(ProviderOptionsSymbol) private readonly options: TypeOptions) {}

    /**
     * This method is called when the module is initialized.
     * It sets the base URL for each configured OAuth service.
     */
    public onModuleInit() {
        for(const provider of this.options.services) {
            provider.baseUrl = this.options.baseUrl;
        }
    }

    /**
     * This method finds an OAuth service by its name.
     * @param service The name of the OAuth service to find.
     * @returns The corresponding BaseOAuthService instance if found, otherwise null.
     */
    public findByService(service: string): BaseOAuthService | null {
        return this.options.services.find(s => s.name === service) ?? null;
    }
}
