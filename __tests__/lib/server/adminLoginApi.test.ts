import type { NextApiRequest, NextApiResponse } from 'next';
import handler from 'pages/api/admin-login';
import {
  adminCredentialsMatch,
  ensureAdminUser,
  getAdminCredentials,
} from 'lib/server/adminAuth';

const authMocks = {
  signInWithPassword: jest.fn(),
};

jest.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: (...args: unknown[]) =>
        authMocks.signInWithPassword(...args),
    },
  }),
}));
jest.mock('lib/server/adminAuth', () => ({
  adminCredentialsMatch: jest.fn(),
  adminEmailForUsername: jest.fn(() => 'admin@notabase.local'),
  ensureAdminUser: jest.fn(),
  getAdminCredentials: jest.fn(),
}));

const mockedGetAdminCredentials = getAdminCredentials as jest.Mock;
const mockedAdminCredentialsMatch = adminCredentialsMatch as jest.Mock;
const mockedEnsureAdminUser = ensureAdminUser as jest.Mock;

type MockRes = {
  statusCode: number;
  body: unknown;
  status: jest.Mock<MockRes, [number]>;
  json: jest.Mock<MockRes>;
  end: jest.Mock<MockRes>;
  setHeader: jest.Mock;
};

const createRes = (): MockRes => {
  const res: MockRes = {
    statusCode: 0,
    body: null,
    status: jest.fn((code: number) => {
      res.statusCode = code;
      return res;
    }),
    json: jest.fn((body: unknown) => {
      res.body = body;
      return res;
    }),
    end: jest.fn(() => res),
    setHeader: jest.fn(),
  };
  return res;
};

const callHandler = async (
  method = 'POST',
  body: Record<string, string> = {}
) => {
  const res = createRes();
  await handler(
    { method, headers: {}, body } as NextApiRequest,
    res as unknown as NextApiResponse
  );
  return res;
};

describe('admin login API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGetAdminCredentials.mockReturnValue({
      username: 'admin',
      password: 'secret-pass',
    });
    mockedAdminCredentialsMatch.mockReturnValue(true);
    mockedEnsureAdminUser.mockResolvedValue({
      userId: 'user-1',
      email: 'admin@notabase.local',
    });
    authMocks.signInWithPassword.mockResolvedValue({
      data: {
        session: {
          access_token: 'access',
          refresh_token: 'refresh',
        },
      },
      error: null,
    });
  });

  it('rejects other methods', async () => {
    const res = await callHandler('GET');
    expect(res.statusCode).toBe(405);
  });

  it('returns 404 when admin login is not configured', async () => {
    mockedGetAdminCredentials.mockReturnValue(null);
    const res = await callHandler('POST', {
      username: 'admin',
      password: 'secret-pass',
    });
    expect(res.statusCode).toBe(404);
  });

  it('rejects a wrong username or password', async () => {
    mockedAdminCredentialsMatch.mockReturnValue(false);
    const res = await callHandler('POST', {
      username: 'admin',
      password: 'nope',
    });
    expect(res.statusCode).toBe(401);
    expect(mockedEnsureAdminUser).not.toHaveBeenCalled();
  });

  it('returns a session for the configured admin', async () => {
    const res = await callHandler('POST', {
      username: 'admin',
      password: 'secret-pass',
    });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      access_token: 'access',
      refresh_token: 'refresh',
    });
  });
});
