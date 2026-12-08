import { NextResponse, type NextRequest } from "next/server";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

const PROTECTED_ROUTES = new Set(["/onboarding", "/dashboard"]);

export const config = {
  matcher: ["/", "/sign-in", "/sign-up", "/onboarding", "/dashboard"],
};

interface SessionResponse {
  user: { onboardingCompletedAt: string | null } | null;
}

const SERVICE_UNAVAILABLE_HTML = `<!DOCTYPE html>
<html lang="en">
  <head><meta charset="utf-8" /><title>Service unavailable</title></head>
  <body style="font-family: sans-serif; display: flex; min-height: 100vh; align-items: center; justify-content: center;">
    <p>Service unavailable. Please try again shortly.</p>
  </body>
</html>`;

function serviceUnavailable(): NextResponse {
  return new NextResponse(SERVICE_UNAVAILABLE_HTML, {
    status: 503,
    headers: { "content-type": "text/html" },
  });
}

async function getSession(request: NextRequest): Promise<{ session: SessionResponse | null; unreachable: boolean }> {
  try {
    const res = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: { cookie: request.headers.get("cookie") ?? "" },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return { session: null, unreachable: true };
    }

    const body = (await res.json()) as SessionResponse | null;
    return { session: body, unreachable: false };
  } catch {
    return { session: null, unreachable: true };
  }
}

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { session, unreachable } = await getSession(request);

  if (unreachable) {
    return PROTECTED_ROUTES.has(pathname) ? serviceUnavailable() : NextResponse.next();
  }

  const signedIn = !!session?.user;
  const onboarded = signedIn && !!session?.user?.onboardingCompletedAt;

  function redirect(path: string) {
    return NextResponse.redirect(new URL(path, request.url));
  }

  switch (pathname) {
    case "/":
    case "/sign-in":
    case "/sign-up":
      if (!signedIn) return NextResponse.next();
      return redirect(onboarded ? "/dashboard" : "/onboarding");
    case "/onboarding":
      if (!signedIn) return redirect("/sign-in");
      return onboarded ? redirect("/dashboard") : NextResponse.next();
    case "/dashboard":
      if (!signedIn) return redirect("/sign-in");
      return onboarded ? NextResponse.next() : redirect("/onboarding");
    default:
      return NextResponse.next();
  }
}
