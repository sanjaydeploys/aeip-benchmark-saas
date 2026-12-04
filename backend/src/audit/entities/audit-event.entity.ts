import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';

/**
 * Persistent record of every significant state-change event in the system.
 *
 * Table name: audit_events
 *
 * Design notes:
 *  - `oldValues` / `newValues` are nullable JSONB columns that capture the
 *    before/after snapshot of the mutated entity.  Store only the fields that
 *    changed, not the full entity, to keep rows lean.
 *  - `metadata` defaults to an empty JSON object so application code may
 *    safely destructure it without null-checks.
 *  - Composite indexes on (organizationId, createdAt) and (entityType, entityId)
 *    support the two most common query patterns: per-org audit log and per-entity
 *    history trail.
 *  - `actorId` is intentionally stored as a plain UUID rather than a FK so that
 *    audit history is preserved even if the actor's account is later deleted.
 */
@Index('idx_audit_events_org_created_at', ['organizationId', 'createdAt'])
@Index('idx_audit_events_entity', ['entityType', 'entityId'])
@Entity('audit_events')
export class AuditEvent {
  /**
   * Surrogate primary key (UUID v4).
   * Using a UUID rather than a serial integer prevents enumeration attacks.
   */
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  /**
   * UUID of the Organization that owns the audited resource.
   * Always populated; every auditable action is scoped to an org.
   */
  @Index('idx_audit_events_organization_id')
  @Column({ type: 'uuid', nullable: false })
  organizationId!: string;

  /**
   * Discriminator that identifies the domain model being audited.
   * Examples: 'Project', 'Task', 'Membership', 'Organization'.
   * Max 100 chars to cover any realistic entity name.
   */
  @Column({ type: 'varchar', length: 100, nullable: false })
  entityType!: string;

  /**
   * UUID of the specific entity instance that was mutated.
   */
  @Column({ type: 'uuid', nullable: false })
  entityId!: string;

  /**
   * Verb describing what happened to the entity.
   * Recommended values: 'created' | 'updated' | 'deleted' | 'invited' |
   * 'role_changed' | 'restored' — but not enforced at the DB level to allow
   * future extension without migrations.
   * Max 100 chars.
   */
  @Column({ type: 'varchar', length: 100, nullable: false })
  action!: string;

  /**
   * UUID of the user (or service account) that triggered the event.
   * Stored as a plain value — not a FK — so audit rows outlive deleted actors.
   */
  @Index('idx_audit_events_actor_id')
  @Column({ type: 'uuid', nullable: false })
  actorId!: string;

  /**
   * JSON snapshot of the entity's relevant fields **before** the mutation.
   * NULL for 'created' events (there is no previous state).
   */
  @Column({ type: 'jsonb', nullable: true, default: null })
  oldValues!: Record<string, unknown> | null;

  /**
   * JSON snapshot of the entity's relevant fields **after** the mutation.
   * NULL for 'deleted' events (the entity no longer exists).
   */
  @Column({ type: 'jsonb', nullable: true, default: null })
  newValues!: Record<string, unknown> | null;

  /**
   * Arbitrary key-value pairs for additional context (e.g. IP address,
   * user-agent, request-id, feature flags).  Defaults to an empty object so
   * callers can safely spread or destructure without null-checks.
   */
  @Column({ type: 'jsonb', nullable: false, default: '{}' })
  metadata!: Record<string, unknown>;

  /**
   * Wall-clock timestamp (UTC) at which the event was persisted.
   * Set automatically by TypeORM; never mutated after insert.
   */
  @CreateDateColumn({ type: 'timestamptz', nullable: false })
  createdAt!: Date;
}
