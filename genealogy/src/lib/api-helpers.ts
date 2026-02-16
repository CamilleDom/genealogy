import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json(
    {
      error: message,
      status,
    },
    { status }
  );
}

export function validationErrorResponse(error: ZodError) {
  const formattedErrors = error.issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));

  return NextResponse.json(
    {
      error: "Données invalides",
      details: formattedErrors,
      status: 422,
    },
    { status: 422 }
  );
}

export function notFoundResponse(resource = "Ressource") {
  return NextResponse.json(
    {
      error: `${resource} non trouvé(e)`,
      status: 404,
    },
    { status: 404 }
  );
}

export function serverErrorResponse(error: unknown) {
  console.error("Erreur serveur :", error);
  return NextResponse.json(
    {
      error: "Erreur interne du serveur",
      status: 500,
    },
    { status: 500 }
  );
}