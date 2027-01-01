import { useEffect, useState } from 'react';

type AuthConfig = {
  adminLogin: boolean;
  isLoaded: boolean;
};

/** Loads whether this instance signs in with the env-configured admin user. */
export default function useAuthConfig(): AuthConfig {
  const [adminLogin, setAdminLogin] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    fetch('/api/auth-config/')
      .then(async (response) => {
        if (!response.ok) {
          return { adminLogin: false };
        }
        return (await response.json()) as { adminLogin?: boolean };
      })
      .then((data) => {
        if (isCurrent) {
          setAdminLogin(Boolean(data.adminLogin));
        }
      })
      .catch(() => {
        if (isCurrent) {
          setAdminLogin(false);
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoaded(true);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  return { adminLogin, isLoaded };
}
