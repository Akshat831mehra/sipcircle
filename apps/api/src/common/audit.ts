import { PrismaService } from '../prisma/prisma.service';

/** Create an audit log without ever failing the caller's happy path. */
export async function audit(
  prisma: PrismaService,
  input: {
    actorId?: string | null;
    actorRole?: string | null;
    action: string;
    entity: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ip?: string | null;
  },
) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        metadata: input.metadata ? (input.metadata as object) : undefined,
        ip: input.ip ?? null,
      },
    });
  } catch {
    // audit must never break the request
  }
}
