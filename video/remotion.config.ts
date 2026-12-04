import {Config} from '@remotion/cli/config';
// Usa el Chromium del sistema si existe (entornos sin acceso a remotion.media)
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
Config.setConcurrency(4);
