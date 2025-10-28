import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, Unique } from 'typeorm';
import { User } from './user.entity';

@Entity()
@Unique(['user', 'provider'])
export class OAuthToken {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => User, user => user.oauthTokens, { onDelete: 'CASCADE' })
    user: User;

    @Column({ nullable: true})
    idProvider: string;

    @Column()
    provider: string;

    @Column('text')
    accessToken: string;

    @Column('text', { nullable: true })
    refreshToken: string;

    @Column({ type: 'timestamp', nullable: true })
    expiresAt: Date | null;
}