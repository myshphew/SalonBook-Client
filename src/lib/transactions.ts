import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api } from "./api";
import { toQuery } from "./services";

export type Transaction = {
  _id: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: "paid" | "failed";
  createdAt: string;
  customer: { _id: string; name: string; email: string } | null;
  service: { _id: string; serviceName: string } | null;
  appointmentDate?: string;
  timeSlot?: string;
};

type TransactionList = { transactions: Transaction[]; total: number; page: number; pages: number };

export const transactionsQuery = (page: number) =>
  queryOptions({
    queryKey: ["transactions", page],
    queryFn: ({ signal }) =>
      api<TransactionList>(`/admin/transactions${toQuery({ page })}`, { signal }),
    placeholderData: keepPreviousData,
    // Payments arrive without anybody doing something on this page.
    staleTime: 0,
  });

/** "cs_test_a1B2…wxyz" is enough to find the payment in Stripe. */
export const shortSessionId = (id: string) => `…${id.slice(-8)}`;
