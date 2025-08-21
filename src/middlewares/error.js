export default function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Server error';
  if (req.log) req.log.error({ err }, 'Unhandled error');
  res.status(status).json({ error: message });
}
