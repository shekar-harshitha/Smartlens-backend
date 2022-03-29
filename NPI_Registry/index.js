const axios = require('axios');
var sleep = require('sleep');

const { Pool } = require('pg')

require('dotenv').config()

// pools will use environment variables
// for connection information
// const pool = new Pool()
const pool = new Pool({
    user: process.env.POSTGRES_USER,
    host: process.env.POSTGRES_HOST,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
    port: 5432,
  })

// insert values into npi registry table
async function saveData(provider_npi, taxonomies) {
    const text = 'INSERT INTO npi_registry(npi, code, specialty, state, main) VALUES($1, $2, $3, $4, $5)'
    for(const taxonomy of taxonomies) {
        const values = [provider_npi,
            taxonomy.code, 
            taxonomy.desc, 
            taxonomy.state, 
            taxonomy.primary]
        await pool.query(text, values);          
    }
}

async function getProviderData(provider_npi) {
    console.log(`Get data for npi ${provider_npi}`);
    try {
        const response = await axios.get(`https://npiregistry.cms.hhs.gov/api/?number=${provider_npi}&enumeration_type=&taxonomy_description=&first_name=&last_name=&organization_name=&address_purpose=&city=&state=&postal_code=&country_code=&limit=&skip=&version=2.0`);
        if(response.data.result_count > 0) {
            console.log(`Save data for npi ${provider_npi}`);
            await saveData(provider_npi, response.data.results[0].taxonomies);
        } else {
            console.log(`No data for npi ${provider_npi}`);
        }
        // sleep.sleep(1); // sleep for 1 seconds
    } catch (error) {
      console.error(error);
    }
  }
// deployment 1
// const query_limit = 100000
// const query_offset = 10000
// deployment 2
//const query_limit = 100000
// const query_offset = 110000
// deployment 3
//const query_limit = 250000
//const query_offset = 210000
// deployment 4
// const query_limit = 250000
// const query_offset = 460000
// deployment 5
// const query_limit = 250000
// const query_offset = 710000
// deployment 6
// const query_limit = 250000
// const query_offset = 960000
// deployment 7
const query_limit = 100000
const query_offset = 1210000

;(async () => {
    const { rows } = await pool.query(`SELECT distinct provider_npi from profile_vii where provider_npi is not null and provider_npi > 1003048810 order by provider_npi limit ${query_limit} offset ${query_offset}`)
    for(const element of rows) {
        await getProviderData(element.provider_npi);
        //sleep.sleep(1); // sleep for 1 seconds
    }
})().catch(err =>
    setImmediate(() => {
        console.log(err);
    })
)
