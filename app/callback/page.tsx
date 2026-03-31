import { redirect } from 'next/navigation';

// Next.js Server Components dynamically intercept the /callback route
// and instantly pipe the OAuth token payload to our secure API Route!
export default async function CallbackPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ [key: string]: string | undefined }> 
}) {
  const sp = await searchParams;
  const queryParams = new URLSearchParams();
  
  if (sp.code) queryParams.append('code', sp.code);
  if (sp.state) queryParams.append('state', sp.state);
  if (sp.error) queryParams.append('error', sp.error);

  // Instantly push everything to the secure Backend Route for PKCE validation
  redirect(`/api/auth/connekt/callback?${queryParams.toString()}`);
}
