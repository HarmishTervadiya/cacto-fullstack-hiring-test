import { Router } from "express";
import {
  getReleases,
  createRelease,
  updateRelease,
  deleteRelease,
  toggleStep,
} from "../controllers/release.controller.ts";

const router = Router();

router.route("/").get(getReleases).post(createRelease);

router.route("/:id").patch(updateRelease).delete(deleteRelease);

router.patch("/:id/steps/:stepKey", toggleStep);

export default router;
