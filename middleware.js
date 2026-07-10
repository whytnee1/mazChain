import { NextResponse } from "next/server";

export function middleware(request){

    const session =
        request.cookies.get("adminSession");

    if(
        request.nextUrl.pathname.startsWith("/admin") &&
        !session &&
        request.nextUrl.pathname !== "/admin/login"
    ){
        return NextResponse.redirect(
            new URL("/admin/login",request.url)
        );
    }

    return NextResponse.next();
}

export const config={
    matcher:["/admin/:path*"]
}