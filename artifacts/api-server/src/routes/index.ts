import { Router, type IRouter } from "express";
import healthRouter from "./health";
import branchesRouter from "./branches";
import customersRouter from "./customers";
import brandsRouter from "./brands";
import partsRouter from "./parts";
import flashcardsRouter from "./flashcards";
import gameRouter from "./game";

const router: IRouter = Router();

router.use(healthRouter);
router.use(branchesRouter);
router.use(customersRouter);
router.use(brandsRouter);
router.use(partsRouter);
router.use(flashcardsRouter);
router.use(gameRouter);

export default router;
