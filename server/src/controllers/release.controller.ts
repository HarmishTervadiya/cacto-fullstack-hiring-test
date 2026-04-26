import { StatusCodes } from "http-status-codes";
import { prisma } from "../lib/prisma.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { RELEASE_STEPS } from "../utils/steps.ts";
import { createReleaseSchema, updateReleaseSchema, toggleStepSchema } from "../utils/validators.ts";

function computeStatus(steps: { completed: boolean }[]): "planned" | "ongoing" | "done" {
  const completedCount = steps.filter((s) => s.completed).length;
  if (completedCount === 0) return "planned";
  if (completedCount === steps.length) return "done";
  return "ongoing";
}

function formatRelease(release: any) {
  return {
    ...release,
    status: computeStatus(release.steps),
    steps: release.steps.map((step: any) => ({
      ...step,
      label: RELEASE_STEPS.find((s) => s.key === step.stepKey)?.label ?? step.stepKey,
    })),
  };
}

export const getReleases = asyncHandler(async (req, res) => {
  const releases = await prisma.release.findMany({
    include: { steps: true },
    orderBy: { createdAt: "desc" },
  });

  const result = releases.map(formatRelease);
  return res.status(StatusCodes.OK).json(new ApiResponse(true, result, null));
});

export const createRelease = asyncHandler(async (req, res) => {
  const parsed = createReleaseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json(new ApiResponse(false, null, parsed.error.issues[0]?.message ?? "Invalid input"));
  }

  const { name, dueDate, additionalInfo } = parsed.data;

  const release = await prisma.release.create({
    data: {
      name,
      dueDate: new Date(dueDate),
      additionalInfo: additionalInfo || "",
      steps: {
        create: RELEASE_STEPS.map((step) => ({
          stepKey: step.key,
          completed: false,
        })),
      },
    },
    include: { steps: true },
  });

  return res.status(StatusCodes.CREATED).json(new ApiResponse(true, formatRelease(release), null));
});

function parseId(id: string | undefined): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export const updateRelease = asyncHandler(async (req, res) => {
  const releaseId = parseId(req.params.id);
  if (!releaseId) {
    return res.status(StatusCodes.BAD_REQUEST).json(new ApiResponse(false, null, "Invalid release ID"));
  }
  const parsed = updateReleaseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json(new ApiResponse(false, null, parsed.error.issues[0]?.message ?? "Invalid input"));
  }

  const release = await prisma.release.update({
    where: { id: releaseId },
    data: { additionalInfo: parsed.data.additionalInfo },
    include: { steps: true },
  });

  return res.status(StatusCodes.OK).json(new ApiResponse(true, formatRelease(release), null));
});

export const deleteRelease = asyncHandler(async (req, res) => {
  const releaseId = parseId(req.params.id);
  if (!releaseId) {
    return res.status(StatusCodes.BAD_REQUEST).json(new ApiResponse(false, null, "Invalid release ID"));
  }

  await prisma.release.delete({
    where: { id: releaseId },
  });

  return res.status(StatusCodes.OK).json(new ApiResponse(true, null, null));
});

export const toggleStep = asyncHandler(async (req, res) => {
  const releaseId = parseId(req.params.id);
  if (!releaseId) {
    return res.status(StatusCodes.BAD_REQUEST).json(new ApiResponse(false, null, "Invalid release ID"));
  }
  const { stepKey } = req.params;
  const parsed = toggleStepSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(StatusCodes.BAD_REQUEST)
      .json(new ApiResponse(false, null, parsed.error.issues[0]?.message ?? "Invalid input"));
  }

  await prisma.releaseStep.update({
    where: {
      releaseId_stepKey: {
        releaseId: releaseId,
        stepKey: stepKey!,
      },
    },
    data: { completed: parsed.data.completed },
  });

  const release = await prisma.release.findUnique({
    where: { id: releaseId },
    include: { steps: true },
  });

  if (!release) {
    return res
      .status(StatusCodes.NOT_FOUND)
      .json(new ApiResponse(false, null, "Release not found"));
  }

  return res.status(StatusCodes.OK).json(new ApiResponse(true, formatRelease(release), null));
});
