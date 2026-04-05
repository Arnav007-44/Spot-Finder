import { Router, type IRouter } from "express";
import healthRouter from "./health";
import parkingRouter from "./parking";
import bookingsRouter from "./bookings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(parkingRouter);
router.use(bookingsRouter);

export default router;
