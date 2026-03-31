import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const TOKEN_URL = "https://connekt.social/oauth/token";
const API_BASE = "https://connekt.social/api/v1";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const code = searchParams.get('code');
        const state = searchParams.get('state');
        const error = searchParams.get('error');

        if (error) {
            return NextResponse.redirect(new URL(`/?error=${error}`, request.url));
        }

        if (!code || !state) {
            return NextResponse.redirect(new URL(`/?error=no_code_provided`, request.url));
        }

        // Retrieve PKCE verifier correctly from the HTTP-only cookie!
        const cookieStore = await cookies();
        const savedState = cookieStore.get('connekt_oauth_state')?.value;
        const verifier = cookieStore.get('connekt_oauth_verifier')?.value;

        if (state !== savedState) {
            return NextResponse.redirect(new URL(`/?error=state_mismatch`, request.url));
        }

        const clientId = process.env.CONNEKT_CLIENT_ID || process.env.NEXT_PUBLIC_CONNEKT_CLIENT_ID;
        const clientSecret = process.env.CONNEKT_CLIENT_SECRET;
        const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/api/auth/connekt/callback";

        const tokenFormData = new URLSearchParams();
        tokenFormData.append('grant_type', 'authorization_code');
        tokenFormData.append('client_id', clientId || '');
        tokenFormData.append('client_secret', clientSecret || '');
        tokenFormData.append('code', code);
        tokenFormData.append('redirect_uri', redirectUri);
        
        // Push the perfectly matching verifier
        if (verifier) {
            tokenFormData.append('code_verifier', verifier);
        }

        const tokenRes = await fetch(TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: tokenFormData.toString()
        });

        if (!tokenRes.ok) {
            const errorData = await tokenRes.text();
            console.error("Token Exchange Error:", errorData);
            return NextResponse.redirect(new URL(`/?error=token_failed`, request.url));
        }

        const tokenData = await tokenRes.json();
        const accessToken = tokenData.access_token;

        // Save the access token securely in an HTTP-only cookie so our React app can hit a proxy endpoint to hydrate
        // Or we can just redirect to the dashboard and let the user view it.
        const response = NextResponse.redirect(new URL('/dashboard', request.url));
        response.cookies.set('connekt_access_token', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/' });
        
        // Clean up OAuth prep cookies
        response.cookies.delete('connekt_oauth_state');
        response.cookies.delete('connekt_oauth_verifier');

        return response;
    } catch (e: any) {
        console.error("Callback execution error:", e);
        return NextResponse.redirect(new URL(`/?error=internal_server_error`, request.url));
    }
}
