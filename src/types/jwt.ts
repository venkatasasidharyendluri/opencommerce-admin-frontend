export interface JwtPayload {
  sub: string;
  userUuid: string;
  roles: string[];
  exp: number;
}