import { Router, type IRouter } from "express";
import healthRouter from "./health";
import webinarRouter from "./webinar";

const router: IRouter = Router();

router.use(healthRouter);
router.use(webinarRouter);

export default router;
