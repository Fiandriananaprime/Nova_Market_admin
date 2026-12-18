import { authHandlers } from './auth.handlers';
import { adminHandlers } from './admin.handlers';
import { platformHandlers } from './platform.handlers';

export const handlers = [
  ...authHandlers,
  ...adminHandlers,
  ...platformHandlers,
];
