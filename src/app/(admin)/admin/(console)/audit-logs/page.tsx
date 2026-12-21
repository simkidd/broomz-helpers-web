"use client";

import { useState } from "react";
import { AdminTitle } from "@/components/admin/shell";
import { SearchBox, TableWrap, Td, Th } from "@/components/admin/search-box";
import { useAdminList } from "@/components/admin/use-list";
import {
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Pagination,
  Select,
  Skeleton,
} from "@/components/ui";
import { useUser } from "@/hooks/use-user";
import type { AuditLog } from "@/lib/api/types";
import { fmtDateTime } from "@/lib/format";

const ENTITY_TYPES = [
  "Booking",
  "ProductOrder",
  "Payment",
  "Refund",
  "Service",
  "ServiceCategory",
  "Product",
  "User",
  "Staff",
  "Customer",
  "BusinessSettings",
  "Availability",
];

export default function AuditLogsPage() {
  const { user } = useUser();
  const allowed = user?.role === "SUPER_ADMIN";
  const [entityType, setEntityType] = useState("");
  const [selected, setSelected] = useState<AuditLog | null>(null);
  const list = useAdminList<AuditLog>(
    "admin-audit-logs",
    "/admin/audit-logs",
    entityType ? { entityType } : {},
    20,
  );

  if (user && !allowed) {
    return (
      <ErrorState
        title="Access denied"
        message="Only Super Admins can view audit logs."
      />
    );
  }

  return (
    <>
      <AdminTitle title="Audit logs">
        <SearchBox
          value={list.search}
          onChange={list.setSearch}
          placeholder="Action or actor…"
        />
        <Select
          aria-label="Filter by entity type"
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            list.resetPage();
          }}
          className="w-44"
        >
          <option value="">All entities</option>
          {ENTITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </AdminTitle>

      {list.isError ? (
        <ErrorState
          title="Couldn’t load audit logs"
          onRetry={() => list.refetch()}
        />
      ) : list.isLoading ? (
        <Skeleton className="h-48" />
      ) : list.data!.data.length === 0 ? (
        <EmptyState
          title="No audit entries"
          message="No activity matched your filter."
        />
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr>
                <Th>When</Th>
                <Th>Action</Th>
                <Th>Entity</Th>
                <Th>Actor</Th>
                <Th>IP</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {list.data!.data.map((row) => (
                <tr key={row.id}>
                  <Td className="whitespace-nowrap text-xs text-muted">
                    {fmtDateTime(row.createdAt)}
                  </Td>
                  <Td className="font-mono text-xs font-semibold text-navy">
                    {row.action}
                  </Td>
                  <Td className="text-xs">
                    <span className="font-medium text-navy">
                      {row.entityType}
                    </span>
                    {row.entityId && (
                      <span className="block font-mono text-[11px] text-muted">
                        {row.entityId.slice(0, 8)}…
                      </span>
                    )}
                  </Td>
                  <Td className="text-xs">{row.actorLabel ?? "system"}</Td>
                  <Td className="font-mono text-xs text-muted">
                    {row.ipAddress ?? "—"}
                  </Td>
                  <Td className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelected(row)}
                    >
                      Details
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <Pagination meta={list.data!.meta} onPage={list.setPage} />
          </div>
        </>
      )}

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? selected.action : "Audit entry"}
        wide
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold text-muted">Timestamp</dt>
                <dd>{fmtDateTime(selected.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted">Actor</dt>
                <dd>
                  {selected.actorLabel ?? "system"}
                  {selected.actorId && (
                    <span className="block font-mono text-xs text-muted">
                      {selected.actorId}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted">Entity</dt>
                <dd>
                  {selected.entityType}
                  {selected.entityId && (
                    <span className="block font-mono text-xs text-muted">
                      {selected.entityId}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-muted">IP address</dt>
                <dd className="font-mono text-xs">
                  {selected.ipAddress ?? "—"}
                </dd>
              </div>
            </dl>
            {selected.userAgent && (
              <div>
                <p className="text-xs font-bold text-muted">User agent</p>
                <p className="mt-1 break-all font-mono text-xs text-muted">
                  {selected.userAgent}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-muted">Metadata</p>
              <pre className="mt-1 max-h-64 overflow-auto border border-line bg-paper p-3 font-mono text-xs">
                {selected.metadata
                  ? JSON.stringify(selected.metadata, null, 2)
                  : "—"}
              </pre>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
