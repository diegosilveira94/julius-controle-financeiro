export default function securityHeaders(req, res, next) {
  res.setHeader("X-Frame-Options", "DENY");
  return next();
}
