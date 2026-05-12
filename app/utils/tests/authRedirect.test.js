import {
  getAuthRouteWithCurrentRedirect,
  getDefaultSignedInRoute,
  getPostAuthRedirectRoute,
  getRedirectFromSearch,
  getRedirectSearch,
  getSearchParam,
  isSafeRedirectPath,
} from '../authRedirect';

describe('authRedirect', () => {
  it('reads query params without losing encoded route characters', () => {
    expect(
      getSearchParam({
        key: 'redirect',
        search: '?code=123&redirect=%2Fissues%2Fdetail%2F216%3Ftab%3Dcomments',
      }),
    ).toEqual('/issues/detail/216?tab=comments');
  });

  it('accepts internal app redirects and rejects open redirects', () => {
    expect(isSafeRedirectPath('/issues/detail/216?tab=comments')).toEqual(true);
    expect(isSafeRedirectPath('https://evil.example')).toEqual(false);
    expect(isSafeRedirectPath('//evil.example')).toEqual(false);
    expect(isSafeRedirectPath('/signin')).toEqual(false);
  });

  it('builds a signin redirect for the current protected route', () => {
    expect(
      getRedirectSearch({
        hash: '#activity',
        pathname: '/messages/abc',
        search: '?thread=123',
      }),
    ).toEqual('?redirect=%2Fmessages%2Fabc%3Fthread%3D123%23activity');
  });

  it('does not redirect back to auth pages', () => {
    expect(
      getRedirectSearch({
        pathname: '/signin',
        search: '?redirect=%2Fdashboard',
      }),
    ).toEqual('');
  });

  it('keeps non-auth modal routes unchanged', () => {
    expect(
      getAuthRouteWithCurrentRedirect({
        pathname: '/issues/detail/216',
        route: '/settings',
      }),
    ).toEqual('/settings');
  });

  it('adds the current path to signin/signup modal routes', () => {
    expect(
      getAuthRouteWithCurrentRedirect({
        pathname: '/issues/detail/216',
        route: '/signin',
      }),
    ).toEqual('/signin?redirect=%2Fissues%2Fdetail%2F216');
  });

  it('falls back to the correct dashboard when no redirect is safe', () => {
    expect(getDefaultSignedInRoute({ isCompany: false })).toEqual('/dashboard');
    expect(getDefaultSignedInRoute({ isCompany: true })).toEqual(
      '/company/dashboard',
    );
    expect(
      getPostAuthRedirectRoute({
        isCompany: false,
        search: '?redirect=https%3A%2F%2Fevil.example',
      }),
    ).toEqual('/dashboard');
  });

  it('uses the safe redirect after auth', () => {
    expect(
      getPostAuthRedirectRoute({
        isCompany: false,
        search: '?redirect=%2Fjobs%2F123',
      }),
    ).toEqual('/jobs/123');
  });
});
