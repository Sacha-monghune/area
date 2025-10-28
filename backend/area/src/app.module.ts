import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MyConfigModule } from './config.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { User } from './entity/user.entity';
import { OAuthToken } from './entity/oauth-token.entity';
import { ScheduleModule } from '@nestjs/schedule';
import { ActionModule } from './action/action.module';
import { ReactionModule } from './reaction/reaction.module';
import { Action } from './entity/action.entity';
import { Reaction } from './entity/reaction.entity';
import { Area } from './entity/area.entity';
import { AreaModule } from './area/area.module';
import { WebhookModule } from './webhook/webhook.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB,
      entities: [User, OAuthToken, Action, Reaction, Area],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([User, OAuthToken, Action, Reaction, Area]),
    MyConfigModule,
    UserModule,
    AuthModule,
    ScheduleModule.forRoot(),
    ActionModule,
    ReactionModule,
    AreaModule,
    WebhookModule
  ],
})
export class AppModule {}
