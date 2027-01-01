import type { NextApiRequest, NextApiResponse } from 'next';
import { isAdminLoginEnabled } from 'lib/server/adminAuth';

/** Tells the login page whether this instance uses env-configured admin auth. */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).end('Method Not Allowed');
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ adminLogin: isAdminLoginEnabled() });
}
