import type { ErrorRequestHandler, RequestHandler } from "express";

interface HttpError extends Error {
  statusCode?: number;
  code?: string;
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "The requested endpoint was not found.",
    },
  });
};

export const errorHandler: ErrorRequestHandler = (
  err: HttpError,
  _req,
  res,
  _next,
) => {
  const statusCode =
    typeof err.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  const isClientError = statusCode < 500;

  if (!isClientError && process.env.NODE_ENV !== "test") {
    console.error("[api-error]", err.message);
  }

  res.status(statusCode).json({
    error: {
      code: isClientError ? (err.code ?? "REQUEST_ERROR") : "INTERNAL_SERVER_ERROR",
      message: isClientError ? err.message : "An unexpected server error occurred.",
    },
  });
};
