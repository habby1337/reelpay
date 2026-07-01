import { describe, it, before, after} from 'mocha'
import { MariaDBContainer, StartedMariaDBContainer } from '../testcontainers/mariadb'
import { getLogger, checkDbEnv} from '@habby1337/common'
import { UpgradeManager } from '@habby1337/common'
import { cleanEnvVars, requiredEnvVars } from '../utils'
import { CURRENT_SCHEMA_VERSION, onSchemaInit, onSchemaUpgrade } from './version-1'
import { migrate } from '../../src/migration/runMigration'
import { CURRENT_SCHEMA_VERSION as CURRENT_SCHEMA_VERSION_MIGRATE } from '../../src/migration/migrate'
import assert from 'assert'

const DB_SCHEMA_SUFFIX = ''

describe('db migration', () => {
  let container: StartedMariaDBContainer;


  before(async function() {
    this.timeout(120_000)
    container = await new MariaDBContainer().start();
    process.env.DB_CONN_OPTIONS = '{"timezone": "Z"}'
    process.env.DB_NAME = container.getDatabase()
    process.env.DB_HOST = container.getHost()
    process.env.DB_PORT = container.getPort() + '';
    process.env.DB_USER = container.getUsername()
    process.env.DB_PASSWORD = container.getUserPassword()

    checkDbEnv(process.env)


    const upgradeManager = new UpgradeManager({version_table_suffix: DB_SCHEMA_SUFFIX})
    await upgradeManager.checkDb(CURRENT_SCHEMA_VERSION_MIGRATE, onSchemaInit, onSchemaUpgrade)

    const res = await container.executeQuery(`SELECT value FROM reelpay._version${DB_SCHEMA_SUFFIX}`)
    assert.strictEqual(Number(res.split('\n')[1].trim()), CURRENT_SCHEMA_VERSION)
  })

  after(async () => {
    await container.stop();
    cleanEnvVars(requiredEnvVars())
  })

  it('should migrate db', async () => {
    await migrate(getLogger())
    const res = await container.executeQuery(`SELECT value FROM reelpay._version${DB_SCHEMA_SUFFIX}`)
    assert.strictEqual(Number(res.split('\n')[1].trim()), CURRENT_SCHEMA_VERSION)
  })

})
