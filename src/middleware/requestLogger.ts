import morgan from 'morgan';
import { logStream } from '../utils/logger';

// Custom token for response time
morgan.token('response-time-ms', (req, res) => {
  if (!res._header || !req._startAt) return '';
  const diff = process.hrtime(req._startAt);
  const ms = Math.round((diff[0] * 1e3) + (diff[1] * 1e-6));
  return `${ms}ms`;
});

// Custom token for request body size
morgan.token('req-body-size', (req) => {
  if (req.body) {
    return JSON.stringify(req.body).length;
  }
  return '0';
});

// Development format
const devFormat = ':method :url :status :response-time-ms - :req-body-size bytes';

// Production format (more compact)
const prodFormat = ':method :url :status :response-time-ms :remote-addr - :user-agent';

export default morgan(
  process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
  {
    stream: logStream,
    skip: (req) => {
      // Skip logging for health checks and static assets
      return req.url === '/health' || req.url.startsWith('/static');
    }
  }
);
