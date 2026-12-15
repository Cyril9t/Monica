import { authenticateRequest } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await authenticateRequest(request);

    if (!user) {
      return Response.json({ message: "Unauthorized" }, { status: 401 });
    }

    return Response.json({ user }, { status: 200 });
  } catch {
    return Response.json({ message: "Unable to authenticate request" }, { status: 500 });
  }
}
