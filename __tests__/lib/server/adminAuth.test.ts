import {
  adminCredentialsMatch,
  adminEmailForUsername,
  getAdminCredentials,
  isAdminLoginEnabled,
} from 'lib/server/adminAuth';

describe('adminAuth', () => {
  const originalUsername = process.env.ADMIN_USERNAME;
  const originalPassword = process.env.ADMIN_PASSWORD;

  afterEach(() => {
    process.env.ADMIN_USERNAME = originalUsername;
    process.env.ADMIN_PASSWORD = originalPassword;
  });

  it('is disabled unless both admin env vars are set', () => {
    delete process.env.ADMIN_USERNAME;
    delete process.env.ADMIN_PASSWORD;
    expect(isAdminLoginEnabled()).toBe(false);
    expect(getAdminCredentials()).toBeNull();

    process.env.ADMIN_USERNAME = 'admin';
    expect(isAdminLoginEnabled()).toBe(false);
  });

  it('maps a username to a local email address', () => {
    expect(adminEmailForUsername('Admin')).toBe('admin@notabase.local');
    expect(adminEmailForUsername('owner@example.com')).toBe(
      'owner@example.com'
    );
  });

  it('accepts only the configured username and password', () => {
    process.env.ADMIN_USERNAME = 'admin';
    process.env.ADMIN_PASSWORD = 'secret-pass';

    expect(adminCredentialsMatch('admin', 'secret-pass')).toBe(true);
    expect(adminCredentialsMatch('admin', 'wrong')).toBe(false);
    expect(adminCredentialsMatch('other', 'secret-pass')).toBe(false);
  });
});
