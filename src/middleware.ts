import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Supabase auth must never be allowed to hang the middleware — a slow or
// unreachable auth endpoint would otherwise surface as a 504. The admin
// layout performs its own auth check, so failing closed here is safe.
const AUTH_TIMEOUT_MS = 2500;

// --- Bot filtering ---------------------------------------------------------
// Allowlist: real search engines we want indexing the site.
const ALLOWED_BOTS = [
  'googlebot',
  'bingbot',
  'duckduckbot',
  'slurp', // Yahoo
  'baiduspider',
  'yandexbot',
  'applebot',
];

// Known bandwidth-wasting bots: AI crawlers, SEO-tool spiders, scrapers.
const BLOCKED_BOTS = [
  'gptbot',
  'chatgpt-user',
  'oai-searchbot',
  'claudebot',
  'claude-web',
  'anthropic-ai',
  'bytespider',
  'ccbot',
  'amazonbot',
  'perplexitybot',
  'semrushbot',
  'ahrefsbot',
  'dotbot',
  'mj12bot',
  'barkrowler',
  'serpstatbot',
  'zoominfobot',
  'petalbot',
  'screaming frog',
];

const BOT_UA_PATTERN = /bot|crawler|spider|scraper|headless/i;

function botResponse(request: NextRequest) {
  // Log blocks so the list can be tuned from Vercel logs.
  console.log(
    `[bot-blocked] ${request.headers.get('user-agent')} ${request.nextUrl.pathname}`,
  );
  return new NextResponse('Forbidden', { status: 403 });
}

function checkBot(request: NextRequest) {
  const ua = request.headers.get('user-agent');

  // Browsers and API clients always send a user-agent; scripts often don't.
  if (!ua) return botResponse(request);

  const lower = ua.toLowerCase();

  if (BLOCKED_BOTS.some((b) => lower.includes(b))) {
    return botResponse(request);
  }

  // Any other bot-like UA must be on the search-engine allowlist.
  if (BOT_UA_PATTERN.test(ua) && !ALLOWED_BOTS.some((b) => lower.includes(b))) {
    return botResponse(request);
  }

  return null;
}

async function getUserSafely(supabase: ReturnType<typeof createServerClient>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      supabase.auth.getUser(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('auth timeout')), AUTH_TIMEOUT_MS);
      }),
    ]);
    return result.data.user;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function middleware(request: NextRequest) {
  const blocked = checkBot(request);
  if (blocked) return blocked;

  const pathname = request.nextUrl.pathname;
  const isAdminPath = pathname.startsWith('/admin');

  // Public pages and the login page don't need a session — skip Supabase
  // entirely so crawler traffic never touches the auth/API layer.
  if (
    !isAdminPath ||
    pathname === '/admin/login' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Refresh the auth session on admin requests.
  const user = await getUserSafely(supabase);

  if (!user) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on all paths except static assets and image optimisation.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
