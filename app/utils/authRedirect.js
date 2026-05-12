const AUTH_ROUTES = [
  '/password-reset',
  '/signin',
  '/signin/verify-github',
  '/signup',
  '/signup/verify-github',
];

const decodeParam = value => {
  if (!value) return '';
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch (error) {
    return '';
  }
};

export const getSearchParam = ({ key, search = '' }) => {
  const query = search.replace(/^\?/, '');
  if (!query) return '';

  return query.split('&').reduce((result, pair) => {
    if (result) return result;
    const [rawKey, ...rawValue] = pair.split('=');
    const decodedKey = decodeParam(rawKey);
    if (decodedKey !== key) return '';
    return decodeParam(rawValue.join('='));
  }, '');
};

export const getDefaultSignedInRoute = ({ isCompany }) =>
  isCompany ? '/company/dashboard' : '/dashboard';

export const isSafeRedirectPath = path => {
  if (!path || typeof path !== 'string') return false;
  if (!path.startsWith('/') || path.startsWith('//')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return false;

  const pathname = path.split(/[?#]/)[0];
  return !AUTH_ROUTES.includes(pathname);
};

export const getRedirectFromSearch = search => {
  const redirect = getSearchParam({ key: 'redirect', search });
  return isSafeRedirectPath(redirect) ? redirect : '';
};

export const getRedirectSearch = ({
  hash = '',
  pathname = '',
  search = '',
} = {}) => {
  const currentPath = `${pathname}${search}${hash}`;
  if (!isSafeRedirectPath(currentPath)) return '';

  return `?redirect=${encodeURIComponent(currentPath)}`;
};

export const getAuthRouteWithCurrentRedirect = ({
  hash = '',
  pathname = '',
  route,
  search = '',
}) => {
  if (route !== '/signin' && route !== '/signup') return route;
  return `${route}${getRedirectSearch({ hash, pathname, search })}`;
};

export const getPostAuthRedirectRoute = ({ isCompany, search }) =>
  getRedirectFromSearch(search) || getDefaultSignedInRoute({ isCompany });
