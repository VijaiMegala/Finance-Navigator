import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, billsTable, accountsTable, transactionsTable } from "@workspace/db";
import {
  CreateBillBody,
  CreateBillResponse,
  GetBillParams,
  GetBillResponse,
  ListBillsQueryParams,
  ListBillsResponse,
  PayBillParams,
  PayBillResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bills", async (req, res): Promise<void> => {
  const params = ListBillsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(billsTable).$dynamic();
  if (params.data.status) {
    query = query.where(eq(billsTable.status, params.data.status));
  }

  const bills = await query.orderBy(billsTable.dueDate);
  res.json(ListBillsResponse.parse(bills.map((b) => ({
    ...b,
    amount: parseFloat(b.amount),
    paidAt: b.paidAt ? b.paidAt.toISOString() : null,
  }))));
});

router.post("/bills", async (req, res): Promise<void> => {
  const parsed = CreateBillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [bill] = await db.insert(billsTable).values(parsed.data).returning();
  res.status(201).json(CreateBillResponse.parse({ ...bill, amount: parseFloat(bill.amount), paidAt: null }));
});

router.get("/bills/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetBillParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bill] = await db.select().from(billsTable).where(eq(billsTable.id, params.data.id));
  if (!bill) {
    res.status(404).json({ error: "Bill not found" });
    return;
  }

  res.json(GetBillResponse.parse({ ...bill, amount: parseFloat(bill.amount), paidAt: bill.paidAt ? bill.paidAt.toISOString() : null }));
});

router.post("/bills/:id/pay", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = PayBillParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [bill] = await db.select().from(billsTable).where(eq(billsTable.id, params.data.id));
  if (!bill) {
    res.status(404).json({ error: "Bill not found" });
    return;
  }

  if (bill.status === "paid") {
    res.status(400).json({ error: "Bill already paid" });
    return;
  }

  // Check account balance if linked
  if (bill.accountId) {
    const [account] = await db.select().from(accountsTable).where(eq(accountsTable.id, bill.accountId));
    if (account && parseFloat(account.balance) < parseFloat(bill.amount)) {
      res.status(400).json({ error: "Insufficient funds" });
      return;
    }
    if (account) {
      await db
        .update(accountsTable)
        .set({ balance: String(parseFloat(account.balance) - parseFloat(bill.amount)) })
        .where(eq(accountsTable.id, account.id));
    }
  }

  const [updated] = await db
    .update(billsTable)
    .set({ status: "paid", paidAt: new Date() })
    .where(eq(billsTable.id, params.data.id))
    .returning();

  // Create a transaction record
  await db.insert(transactionsTable).values({
    type: "bill",
    amount: bill.amount,
    currency: bill.currency,
    description: `Paid: ${bill.name}`,
    status: "completed",
    billId: bill.id,
    fromAccountId: bill.accountId ?? null,
    category: bill.category,
  });

  res.json(PayBillResponse.parse({ ...updated, amount: parseFloat(updated.amount), paidAt: updated.paidAt ? updated.paidAt.toISOString() : null }));
});

export default router;
