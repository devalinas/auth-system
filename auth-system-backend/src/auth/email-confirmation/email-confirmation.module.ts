import { forwardRef, Module } from '@nestjs/common';

import { MailModule } from '@/libs/mail/mail.module';
import { UserService } from '@/user/user.service';

import { EmailConfirmationController } from './email-confirmation.controller';
import { EmailConfirmationService } from './email-confirmation.service';
import { AuthModule } from '../auth.module';

@Module({
  imports: [MailModule, forwardRef(() => AuthModule)],
  controllers: [EmailConfirmationController],
  providers: [EmailConfirmationService, UserService],
  exports: [EmailConfirmationService]
})
export class EmailConfirmationModule {}
