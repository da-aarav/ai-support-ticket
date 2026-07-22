import { createApp } from './app';
import { config } from './config';

const app = createApp();

app.listen(config.port, () => {
  console.log(`Support Ticket API listening on port ${config.port} (${config.env})`);
});
