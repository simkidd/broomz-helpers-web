import type { ReactNode } from "react";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { RequireAuth } from "@/components/require-auth";

export default function CustomerAccountLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequireAuth roles={["CUSTOMER"]} loginPath="/account/login">
      <div className="container-x py-10 lg:py-14">
        <CustomerAccountNav />
        {children}
      </div>
    </RequireAuth>
  );
}
