import { handleWorkerApiOrSeo, type WorkerEnv } from '../src/workerCore.ts';

export const config = {
  runtime: 'edge',
};

export default async function handler(request: Request): Promise<Response> {
  const env: WorkerEnv = {
    APP_URL: process.env.APP_URL || 'https://tasklume-ashen.vercel.app',
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GROQ_MODEL: process.env.GROQ_MODEL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    GEMINI_MODEL: process.env.GEMINI_MODEL,
    CONTACT_RECIPIENT_EMAIL: process.env.CONTACT_RECIPIENT_EMAIL,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    TASKLUME_ADMIN_TOKEN: process.env.TASKLUME_ADMIN_TOKEN,
    GOOGLE_SITE_VERIFICATION: process.env.GOOGLE_SITE_VERIFICATION,
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  };

  const response = await handleWorkerApiOrSeo(request, env);
  return response ?? new Response(
    JSON.stringify({ error: 'API route not found.' }),
    {
      status: 404,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}
