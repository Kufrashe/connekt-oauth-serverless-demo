import { NextResponse } from 'next/server';
import crypto from 'crypto';

const AUTHORIZE_URL = "https://connekt.social/oauth/authorize";

export async function GET(request: Request) {
    // Generate PKCE parameters cleanly on the serverless edge
    const verifier = crypto.randomBytes(32).toString('base64url');
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
    const state = crypto.randomBytes(16).toString('base64url');

    const clientId = process.env.CONNEKT_CLIENT_ID || process.env.NEXT_PUBLIC_CONNEKT_CLIENT_ID;
    const redirectUri = process.env.NEXT_PUBLIC_REDIRECT_URI || "http://localhost:3000/api/auth/connekt/callback";

    // Build the Connekt Authorize URL
    const params = new URLSearchParams({
        response_type: 'code',
        client_id: clientId || '',
        redirect_uri: redirectUri,
        scope: 'profile.read posts.read',
        state: state,
        code_challenge: challenge,
        code_challenge_method: 'S256'
    });

    const url = `${AUTHORIZE_URL}?${params.toString()}`;
    const response = NextResponse.redirect(url);

    // Save the verifier and state securely inside an HTTP-only cookie!
    // This is vastly more secure than LocalStorage and guarantees the PKCE exchange works perfectly.
    response.cookies.set('connekt_oauth_state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/' });
    response.cookies.set('connekt_oauth_verifier', verifier, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/' });

    return response;
}
