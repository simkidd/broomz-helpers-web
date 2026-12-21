"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AdminTitle } from "@/components/admin/shell";
import { SearchBox, TableWrap, Td, Th } from "@/components/admin/search-box";
import { useAdminList } from "@/components/admin/use-list";
import {
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Pagination,
  PasswordInput,
  Select,
  Skeleton,
} from "@/components/ui";
import { useUser } from "@/hooks/use-user";
import { ApiError } from "@/lib/api/client";
import { adminApi } from "@/lib/api/modules/admin.api";
import { type AdminUser, type Role } from "@/lib/api/types";
import { fmtDateTime, titleCase } from "@/lib/format";
import { passwordSchema, phoneSchema } from "@/lib/schemas";

const ROLE_RANK: Record<Role, number> = {
  SUPER_ADMIN: 4,
  ADMIN: 3,
  OPERATIONS_MANAGER: 2,
  STAFF: 1,
  CUSTOMER: 0,
};

const ALL_BACKOFFICE_ROLES: { value: Role; label: string }[] = [
  { value: "SUPER_ADMIN", label: "Super Admin — full access" },
  { value: "ADMIN", label: "Admin — business & catalogue config" },
  { value: "OPERATIONS_MANAGER", label: "Operations Manager" },
  { value: "STAFF", label: "Staff — assigned jobs only" },
];

function assignableRoles(actorRole: Role): { value: Role; label: string }[] {
  if (actorRole === "SUPER_ADMIN") return ALL_BACKOFFICE_ROLES;
  return ALL_BACKOFFICE_ROLES.filter(
    (r) => ROLE_RANK[r.value] < ROLE_RANK[actorRole],
  );
}

function canManageTarget(actorRole: Role, targetRole: Role): boolean {
  if (actorRole === "SUPER_ADMIN") return true;
  return ROLE_RANK[targetRole] < ROLE_RANK[actorRole];
}

export default function UsersPage() {
  const { user } = useUser();
  const allowed = user?.role === "SUPER_ADMIN";
  const list = useAdminList<AdminUser>("admin-users", "/admin/users");
  const [dlg, setDlg] = useState<
    { kind: "new" } | { kind: "edit"; u: AdminUser } | null
  >(null);

  if (user && !allowed) {
    return (
      <ErrorState
        title="Access denied"
        message="Only Super Admins can manage back-office user accounts."
      />
    );
  }

  return (
    <>
      <AdminTitle title="Users">
        <SearchBox value={list.search} onChange={list.setSearch} />
        {allowed && (
          <Button variant="gold" onClick={() => setDlg({ kind: "new" })}>
            Add user
          </Button>
        )}
      </AdminTitle>

      {list.isError ? (
        <ErrorState
          title="Couldn’t load users"
          onRetry={() => list.refetch()}
        />
      ) : list.isLoading ? (
        <Skeleton className="h-48" />
      ) : list.data!.data.length === 0 ? (
        <EmptyState
          title="No users found"
          message="Create back-office accounts for admins, operations managers, and staff."
        />
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Role</Th>
                <Th>Contact</Th>
                <Th>Last login</Th>
                <Th>Status</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {list.data!.data.map((u) => {
                const manageable =
                  !!user && canManageTarget(user.role, u.role);
                return (
                  <tr key={u.id}>
                    <Td>
                      <span className="font-medium text-navy">
                        {u.firstName} {u.lastName}
                      </span>
                      {user?.id === u.id && (
                        <span className="ml-2 text-xs text-muted">(you)</span>
                      )}
                    </Td>
                    <Td>{titleCase(u.role)}</Td>
                    <Td>
                      {u.email}
                      {u.phone && (
                        <span className="block text-xs text-muted">
                          {u.phone}
                        </span>
                      )}
                    </Td>
                    <Td className="text-muted">
                      {u.lastLoginAt ? fmtDateTime(u.lastLoginAt) : "Never"}
                    </Td>
                    <Td>
                      {u.isActive ? (
                        "Active"
                      ) : (
                        <span className="text-zinc-500">Deactivated</span>
                      )}
                    </Td>
                    <Td className="text-right">
                      {manageable && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDlg({ kind: "edit", u })}
                        >
                          Manage
                        </Button>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <Pagination meta={list.data!.meta} onPage={list.setPage} />
          </div>
        </>
      )}

      <Dialog
        open={!!dlg}
        onClose={() => setDlg(null)}
        title={
          dlg?.kind === "edit"
            ? `${dlg.u.firstName} ${dlg.u.lastName}`
            : "Add back-office user"
        }
        wide
      >
        {dlg?.kind === "new" && user && (
          <NewUser
            actorRole={user.role}
            onDone={() => {
              setDlg(null);
              void list.refetch();
            }}
          />
        )}
        {dlg?.kind === "edit" && user && (
          <EditUser
            u={dlg.u}
            actorId={user.id}
            actorRole={user.role}
            onDone={() => {
              setDlg(null);
              void list.refetch();
            }}
          />
        )}
      </Dialog>
    </>
  );
}

function NewUser({
  actorRole,
  onDone,
}: {
  actorRole: Role;
  onDone: () => void;
}) {
  const roles = assignableRoles(actorRole);
  const [f, setF] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: roles[0]?.value ?? ("OPERATIONS_MANAGER" as Role),
  });
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string) =>
    setF((p) => ({ ...p, [k]: v }));

  const create = useMutation({
    mutationFn: () =>
      adminApi.userCreate({
        firstName: f.firstName.trim(),
        lastName: f.lastName.trim(),
        email: f.email.trim(),
        phone: f.phone.trim() || undefined,
        password: f.password,
        role: f.role,
      }),
    onSuccess: () => {
      toast.success("User account created");
      onDone();
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.firstName.trim()) e.firstName = "Required";
    if (!f.lastName.trim()) e.lastName = "Required";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email";
    if (f.phone && !phoneSchema.safeParse(f.phone).success)
      e.phone = "Invalid phone number";
    const pw = passwordSchema.safeParse(f.password);
    if (!pw.success) e.password = pw.error.issues[0].message;
    setErr(e);
    if (!Object.keys(e).length) create.mutate();
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="First name" required error={err.firstName}>
        {(p) => (
          <Input
            value={f.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            {...p}
          />
        )}
      </Field>
      <Field label="Last name" required error={err.lastName}>
        {(p) => (
          <Input
            value={f.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            {...p}
          />
        )}
      </Field>
      <Field label="Email (sign-in)" required error={err.email}>
        {(p) => (
          <Input
            type="email"
            value={f.email}
            onChange={(e) => set("email", e.target.value)}
            {...p}
          />
        )}
      </Field>
      <Field label="Phone" error={err.phone}>
        {(p) => (
          <Input
            type="tel"
            value={f.phone}
            onChange={(e) => set("phone", e.target.value)}
            {...p}
          />
        )}
      </Field>
      <Field label="Role" required className="sm:col-span-2">
        {(p) => (
          <Select
            value={f.role}
            onChange={(e) => set("role", e.target.value)}
            {...p}
          >
            {roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        label="Initial password"
        required
        error={err.password}
        help="Share it securely; they can change it after signing in."
        className="sm:col-span-2"
      >
        {(p) => (
          <PasswordInput
            autoComplete="new-password"
            value={f.password}
            onChange={(e) => set("password", e.target.value)}
            {...p}
          />
        )}
      </Field>
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button variant="gold" loading={create.isPending} onClick={submit}>
          Create
        </Button>
      </div>
    </div>
  );
}

function EditUser({
  u,
  actorId,
  actorRole,
  onDone,
}: {
  u: AdminUser;
  actorId: string;
  actorRole: Role;
  onDone: () => void;
}) {
  const qc = useQueryClient();
  const isSelf = u.id === actorId;
  const roles = assignableRoles(actorRole);
  const [firstName, setFirstName] = useState(u.firstName);
  const [lastName, setLastName] = useState(u.lastName);
  const [phone, setPhone] = useState(u.phone ?? "");
  const [role, setRole] = useState<Role>(u.role);
  const [active, setActive] = useState(u.isActive);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [pwErr, setPwErr] = useState<string | undefined>();

  const save = useMutation({
    mutationFn: () =>
      adminApi.userUpdate(u.id, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim() || undefined,
        ...(isSelf ? {} : { role, isActive: active }),
      }),
    onSuccess: () => {
      toast.success("User updated");
      setConfirmDeactivate(false);
      void qc.invalidateQueries({ queryKey: ["admin-users"] });
      onDone();
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const resetPw = useMutation({
    mutationFn: () => adminApi.userResetPassword(u.id, newPassword),
    onSuccess: () => {
      toast.success("Password reset and active sessions revoked");
      setNewPassword("");
      setPwErr(undefined);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const handleResetPw = () => {
    const parsed = passwordSchema.safeParse(newPassword);
    if (!parsed.success) {
      setPwErr(parsed.error.issues[0].message);
      return;
    }
    setPwErr(undefined);
    resetPw.mutate();
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name" required>
          {(p) => (
            <Input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              {...p}
            />
          )}
        </Field>
        <Field label="Last name" required>
          {(p) => (
            <Input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              {...p}
            />
          )}
        </Field>
        <Field label="Phone">
          {(p) => (
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              {...p}
            />
          )}
        </Field>
        <Field label="Role">
          {(p) => (
            <Select
              value={role}
              disabled={isSelf}
              onChange={(e) => setRole(e.target.value as Role)}
              {...p}
            >
              {roles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="sm:col-span-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={active}
              disabled={isSelf}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-[#071B3B]"
            />
            Account active
            {isSelf && (
              <span className="text-xs text-muted">
                (you cannot deactivate or change the role of your own account)
              </span>
            )}
          </label>
        </div>
        <div className="sm:col-span-2">
          <Button
            variant="gold"
            loading={save.isPending}
            onClick={() =>
              u.isActive && !active ? setConfirmDeactivate(true) : save.mutate()
            }
          >
            Save changes
          </Button>
        </div>
      </div>

      <section className="border-t border-line pt-4">
        <h3 className="mb-3 text-base">Reset password</h3>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field
            label="New password"
            error={pwErr}
            className="flex-1"
          >
            {(p) => (
              <PasswordInput
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                {...p}
              />
            )}
          </Field>
          <Button
            variant="outline"
            loading={resetPw.isPending}
            onClick={handleResetPw}
          >
            Reset password
          </Button>
        </div>
      </section>

      <ConfirmDialog
        open={confirmDeactivate}
        onClose={() => setConfirmDeactivate(false)}
        onConfirm={() => save.mutate()}
        title="Deactivate user account?"
        message={`${u.firstName} will no longer be able to sign in.`}
        confirmLabel="Deactivate account"
        loading={save.isPending}
      />
    </div>
  );
}
