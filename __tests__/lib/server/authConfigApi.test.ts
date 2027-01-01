import type { NextApiRequest, NextApiResponse } from 'next';
import handler from 'pages/api/auth-config';
import { isAdminLoginEnabled } from 'lib/server/adminAuth';

jest.mock('lib/server/adminAuth', () => ({
  isAdminLoginEnabled: jest.fn(),
}));

const mockedIsAdminLoginEnabled = isAdminLoginEnabled as jest.Mock;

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

describe('auth config API', () => {
  it('reports whether admin login is enabled', async () => {
    mockedIsAdminLoginEnabled.mockReturnValue(true);
    const res = createRes();
    handler(
      { method: 'GET', headers: {} } as NextApiRequest,
      res as unknown as NextApiResponse
    );
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ adminLogin: true });
  });
});
