import { AccessTokenRevocationService } from './access-token-revocation.service';

describe('AccessTokenRevocationService', () => {
  let service: AccessTokenRevocationService;

  beforeEach(() => {
    service = new AccessTokenRevocationService();
  });

  it('should_revoke_tokens_issued_before_revocation', () => {
    const issuedAtSeconds = Math.floor(Date.now() / 1000) - 30;

    service.revokeUserSessions('user-1');

    expect(service.isUserSessionRevoked('user-1', issuedAtSeconds)).toBe(true);
  });

  it('should_not_revoke_tokens_for_other_users', () => {
    const issuedAtSeconds = Math.floor(Date.now() / 1000) - 30;

    service.revokeUserSessions('user-1');

    expect(service.isUserSessionRevoked('user-2', issuedAtSeconds)).toBe(false);
  });

  it('should_return_false_when_iat_is_missing', () => {
    service.revokeUserSessions('user-1');

    expect(service.isUserSessionRevoked('user-1', undefined)).toBe(false);
  });
});
