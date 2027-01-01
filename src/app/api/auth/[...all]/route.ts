import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { connectDatabase } from "@/lib/db";

const handler = toNextJsHandler(auth);

const withDatabase = (handle: (request: Request) => Promise<Response>) => async (request: Request) => {
  try {
    await connectDatabase();
  } catch (error) {
    console.error("The database can't be reached:", error instanceof Error ? error.name : "unknown error");
    return Response.json(
      { code: "DATABASE_UNREACHABLE", message: "Accounts aren't available right now. Try again in a minute." },
      { status: 503 },
    );
  }
  return handle(request);
};

export const GET = withDatabase(handler.GET);
export const POST = withDatabase(handler.POST);
