import { Router, type IRouter } from "express";
import healthRouter from "./health";
import aicooRouter from "./aicoo";

const router: IRouter = Router();

router.use(healthRouter);
router.use(aicooRouter);

export default router;
