import { NextRequest, NextResponse } from "next/server";
import { getSession } from "./lib/session";

export default async function middleware(req: NextRequest) {
  const session = await getSession();


  if (!session || !session.user.id) {
    return NextResponse.redirect(new URL("/signin", req.nextUrl));
  }


  if (req.nextUrl.pathname.startsWith("/dashboard/admin")) {
    if (!(session.user.role=="ADMIN")) {  
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }
  }

  if (req.nextUrl.pathname.startsWith("/dashboard/lawyers")) {
    if (!(session.user.role=="LAWYER")) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};