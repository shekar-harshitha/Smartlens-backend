require('dotenv').config();
const axios = require('axios');
//var sleep = require('sleep');
const Geocodio = require('geocodio-library-node');
const geocoder = new Geocodio(process.env.API_KEY);

const { Pool } = require('pg')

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

async function updateFipsCode(provider_npi, address) {
    console.log('Working on NPI', provider_npi);
    try{
        const response = await geocoder.geocode(address, ['census2010', 'census']);
        if(response.results.length > 0) {
            const fips_code = response.results[response.results.length-1].fields.census['2021'].county_fips;
            const text = 'UPDATE npi_registry_address SET fips_code = $2 where npi = $1'
            const values = [provider_npi, fips_code];
            await pool.query(text, values);
            console.log(`Updated the fips_code ${fips_code} for NPI ${provider_npi}!!`);
        } else {
            console.log(`No FIPs Response for ${provider_npi}`);
            const text = 'UPDATE npi_registry_address SET fips_code = 0 where npi = $1'
            const values = [provider_npi];
            await pool.query(text, values);
        }
    }
    catch(error) {
        console.error(error);
    }
}

const query_limit = 150000
const query_offset = 0

// job 1
//const query_limit = 100000
//const query_offset = 0
// job 2
// const query_limit = 100000
// const query_offset = 100000
// job 3
//const query_limit = 100000
//const query_offset = 200000
// job 4
//const query_limit = 200000
// const query_offset = 300000
// job 5
//const query_limit = 200000
//const query_offset = 500000
// job 6
//const query_limit = 200000
//const query_offset = 700000
// job 7
// const query_limit = 200000
// const query_offset = 900000
// job 8
// const query_limit = 200000
// const query_offset = 1100000

;(async () => {
    const { rows } = await pool.query(`select npi, address || ', '||city||' '||state as address from npi_registry_address where fips_code is null order by npi limit ${query_limit} offset ${query_offset}`)
    for(const element of rows) {
        await updateFipsCode(element.npi, element.address);
        //sleep.sleep(1); // sleep for 1 seconds
    }
})().catch(err =>
    setImmediate(() => {
        console.log(err);
    })
)
