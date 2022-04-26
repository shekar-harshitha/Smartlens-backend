require('dotenv').config();
const axios = require('axios');
var sleep = require('sleep');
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

// insert values into npi registry table
async function saveTaxonomyData(provider_npi, taxonomies) {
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

// insert values into npi registry address table
async function saveAddressData(provider_npi, address) {
    let fips_code;
    const text = 'INSERT INTO npi_registry_address(npi, address_type, address, state, city, postal_code, fips_code) VALUES($1, $2, $3, $4, $5, $6, $7)'
    fips_code = await getFipsCode(address, provider_npi);
    const values = [provider_npi,
                address.address_type, 
                address.address_1, 
                address.state, 
                address.city,
                address.postal_code,
                fips_code];
    await pool.query(text, values);          
}

//Fetch the FIPs Code for each address
async function getFipsCode(address, provider_npi) {
    let fips_code;
    try {
        const response = await geocoder.geocode(`${address.address_1}, ${address.city} ${address.state}`, ['census2010', 'census']);
        if (response.results.length > 0) {
            fips_code = response.results[response.results.length - 1].fields.census['2021'].county_fips;
        } else {
            console.log(`No FIPs Response for ${provider_npi}`);
            fips_code = '0';
        }
    } catch (error) {
        console.error(error);
    }
    return fips_code;
}

async function getProviderData(provider_npi) {
    console.log(`Get data for npi ${provider_npi}`);
    try {
        const response = await axios.get(`https://npiregistry.cms.hhs.gov/api/?number=${provider_npi}&enumeration_type=&taxonomy_description=&first_name=&last_name=&organization_name=&address_purpose=&city=&state=&postal_code=&country_code=&limit=&skip=&version=2.0`);
        if(response.data.result_count > 0) {
            console.log(`Save data for npi ${provider_npi}`);
            await saveAddressData(provider_npi, response.data.results[0].addresses[0]);
            await saveTaxonomyData(provider_npi, response.data.results[0].taxonomies);
        } else {
            console.log(`No data for npi ${provider_npi}`);
        }
        // sleep.sleep(1); // sleep for 1 seconds
    } catch (error) {
      console.error(error);
    }
  }

const query_limit = 150000
const query_offset = 0
// job 1
// const query_limit = 100000
// const query_offset = 0
// job 2
// const query_limit = 100000
// const query_offset = 100000
// job 3
// const query_limit = 100000
// const query_offset = 200000
// job 4
// const query_limit = 200000
// const query_offset = 300000
// job 5
// const query_limit = 200000
// const query_offset = 500000
// job 6
// const query_limit = 200000
// const query_offset = 700000
// job 7
// const query_limit = 200000
// const query_offset = 900000
// job 8
// const query_limit = 200000
// const query_offset = 1100000

;(async () => {
    const { rows } = await pool.query(`SELECT distinct provider_npi from profile_v6 where provider_npi is not null and provider_specialty is null order by provider_npi limit ${query_limit} offset ${query_offset}`)
    /*const { rows } = await pool.query(`
        select pr.provider_npi from profile_vii pr left join npi_registry nr on pr.provider_npi = nr.npi 
        where nr.code is null and pr.provider_npi is not null
     `)*/
    for(const element of rows) {
        await getProviderData(element.provider_npi);
        //sleep.sleep(1); // sleep for 1 seconds
    }
})().catch(err =>
    setImmediate(() => {
        console.log(err);
    })
)
