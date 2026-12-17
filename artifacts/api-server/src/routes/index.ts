import { Router, type IRouter } from "express";
import healthRouter from "./health";
import webinarRouter from "./webinar";
import heroVideoRouter from "./hero-video";

const router: IRouter = Router();

router.use(healthRouter);
router.use(webinarRouter);
router.use(heroVideoRouter);

export default router;
