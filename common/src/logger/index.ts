import pino, { stdSerializers } from "pino";

class Logger {
  private logger!: pino.Logger;

  constructor() {
    this.initLogger();
  }

  protected initLogger() {
    if (this.logger) return this.logger;
    const { LOGGER_LEVEL, LOGGER_NAME, npm_package_name } = process.env;

    const logLevel = (LOGGER_LEVEL || 'info').toLowerCase();

    const logParams: pino.LoggerOptions = {
      serializers: {
        req: stdSerializers.req,
        res: stdSerializers.res,
        err: stdSerializers.err,
      },
      level: logLevel,
    };

    if (process.stdout.isTTY) {
      logParams.transport = {
        targets: [{
          level: logLevel,
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }],
      };
    }

    logParams.name = LOGGER_NAME || npm_package_name || 'app';

    this.logger = pino(logParams)
  }

  public getLogger(): pino.Logger {
    if (this.logger) return this.logger;
    this.initLogger();
    return this.logger;
  }
}

export const getLogger = () => new Logger().getLogger();