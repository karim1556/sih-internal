import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'

export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Protect /dashboard and /station-master
  const url = request.nextUrl.clone()
  
  const isOperatorRoute = url.pathname.startsWith('/dashboard') || url.pathname.startsWith('/station-master')
  if (isOperatorRoute && !user) {
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  const isPassengerRoute = url.pathname.startsWith('/passenger') && !url.pathname.startsWith('/passenger-login')
  if (isPassengerRoute && !user) {
    url.pathname = '/passenger-login'
    return NextResponse.redirect(url)
  }

  // Optional: If they are logged in, we could fetch their profile from user_profiles
  // and do role-based redirects if they try to access the wrong dashboard,
  // but for now, checking if they are logged in at all is the main priority.

  return supabaseResponse
}
