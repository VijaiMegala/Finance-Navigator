import { Router, type IRouter } from "express";
import healthRouter from "./health";
import accountsRouter from "./accounts";
import contactsRouter from "./contacts";
import billsRouter from "./bills";
import transactionsRouter from "./transactions";
import summaryRouter from "./summary";

const router: IRouter = Router();

router.use(healthRouter);
router.use(accountsRouter);
router.use(contactsRouter);
router.use(billsRouter);
router.use(transactionsRouter);
router.use(summaryRouter);

export default router;
