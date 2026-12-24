"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  listAdminUsers,
  setUserRole,
  setUserSuspended,
  type AdminUser,
  type AdminUserListResult,
  type UserRole,
} from "@/api/admin";
import { useSession } from "@/api/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function UserRow({
  user,
  isSelf,
  onChanged,
}: {
  user: AdminUser;
  isSelf: boolean;
  onChanged: () => Promise<void>;
}) {
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, message: string) => {
    setIsBusy(true);
    try {
      await action();
      toast.success(message);
      await onChanged();
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to update account",
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Card className="border-nirog-mint">
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-nirog-ink">
            {user.name || "Unnamed user"}
          </p>
          <p className="text-small text-nirog-ink/70">{user.email}</p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge variant="secondary" className="capitalize">
              {user.role}
            </Badge>
            {user.isVerified && <Badge variant="outline">Verified</Badge>}
            {user.isSuspended && (
              <Badge variant="outline" className="text-status-cancelled">
                Suspended
              </Badge>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={user.role}
            disabled={isBusy || isSelf}
            onValueChange={(value) =>
              void run(
                () => setUserRole(user._id, value as UserRole),
                "Role updated",
              )
            }
          >
            <SelectTrigger
              className="w-32"
              aria-label={`Role for ${user.email}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="patient">Patient</SelectItem>
              <SelectItem value="operator">Operator</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy || isSelf}
            onClick={() =>
              void run(
                () => setUserSuspended(user._id, !user.isSuspended),
                user.isSuspended ? "Account reactivated" : "Account suspended",
              )
            }
          >
            {user.isSuspended ? "Reactivate" : "Suspend"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminUsersPage() {
  const { user: currentUser } = useSession();
  const [result, setResult] = useState<AdminUserListResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const data = await listAdminUsers();
      setResult(data);
      setError("");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Unable to load users",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initial = async () => {
      try {
        const data = await listAdminUsers();
        if (active) {
          setResult(data);
          setError("");
        }
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error ? caught.message : "Unable to load users",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void initial();
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Users and roles
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Assign roles and suspend or reactivate accounts. Your own role and
        suspension cannot be changed here.
      </p>

      {result && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total", value: result.meta.total },
            { label: "Patients", value: result.meta.counts.patient },
            { label: "Operators", value: result.meta.counts.operator },
            { label: "Admins", value: result.meta.counts.admin },
          ].map((item) => (
            <Card key={item.label} className="border-nirog-mint">
              <CardHeader>
                <CardTitle className="text-small text-nirog-ink/70">
                  {item.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-display text-section font-bold text-nirog-primary">
                  {item.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <section className="mt-8" aria-live="polite">
        {isLoading && (
          <p className="text-small text-nirog-ink/70">Loading users…</p>
        )}
        {error && (
          <p className="text-small text-status-cancelled" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && result?.data.length === 0 && (
          <p className="text-small text-nirog-ink/70">No user accounts yet.</p>
        )}
        <div className="mt-4 flex flex-col gap-3">
          {result?.data.map((user) => (
            <UserRow
              key={user._id}
              user={user}
              isSelf={user._id === currentUser?.id}
              onChanged={load}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
