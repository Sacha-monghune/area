import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { OAuthToken } from './oauth-token.entity';
import { Action } from './action.entity';
import { Reaction } from './reaction.entity';
import { Area } from './area.entity';

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    email: string;

    @Column({ nullable: true })
    name: string;

    @Column()
    password: string;

    @OneToMany(() => OAuthToken, token => token.user, { cascade: true })
    oauthTokens: OAuthToken[];

    @OneToMany(() => Action, action => action.user)
    actions: Action[];

    @OneToMany(() => Reaction, reaction => reaction.user)
    reactions: Reaction[];

    @OneToMany(() => Area, area => area.user)
    areas: Area[];
}