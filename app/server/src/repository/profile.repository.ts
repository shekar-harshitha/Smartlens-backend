import { EntityRepository, Repository } from 'typeorm';
import { Profile } from '../domain/profile.entity';

@EntityRepository(Profile)
export class ProfileRepository extends Repository<Profile> {

    readonly innerQuery = `select c.*
                                ,percent_rank () over (order by netZScore) as pct_rank
                                ,percent_rank () over (order by globZScore) as glob_pct_rank
                            from
                            (
                                select b.*
                                ,case 
                                    when stddev = 0 then 0
                                    else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
                                end as netZScore
                                ,case
                                    when glstddevpop = 0. then 0
                                    else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
                                end as globZScore
                                from
                                (
                                    select *
                                        , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                        , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                                        from
                                    view_zscores a
                                    where a.contract_org = $1
                                    and ($2::text is null or contract_id = $2::text)
                                    and ($3::text is null or provider_specialty = $3::text)
                                    and ($4::text is null or region = $4::text)
                                    and ($5::text is null or provider_state = $5::text)
                                ) b
                                order by netZScore
                            ) c`;

    getHccInnerQuery(version, isPeer, clientName) {
        const otherFilters =  `and ($2::text is null or provider_specialty = $2::text)
and ($3::text is null or region = $3::text)
and ($4::text is null or provider_state = $4::text)
and ($5::integer is null or hcc.year = $5::integer)
and ($6::text is null or is_pcp = $6::boolean)
and ($7::text is null or is_specialist = $7::boolean)`
        const contractFilter = `and ($1::text is null or contract_id = $1::text)`;

        const filters = isPeer ? otherFilters : `${contractFilter}
${otherFilters}`;

        return `select distinct provider_npi,
                    ${!isPeer ? 'icd.bene_cnt' : '0 as bene_cnt'},
                    ${!isPeer ? '0 as bene_cnt_peer' : 'icd.bene_cnt as bene_cnt_peer'},
                    ${version} as hcc_version,
                    hcc.year as hccYear,
                    hcc.hcc_description as description
            from view_zscores a
            JOIN icd_npi_network icd
            on a.provider_npi = icd.fk_provider_id
            and icd.icd_code is not null
            and icd_desc is not null
            and icd.year  <= '2019'
            JOIN medicare_model_mapping hcc
            on icd.icd_code = hcc.diagnosis_code
            and hcc.diagnosis_code is not null
            and ${version} is not null
            and hcc.year  <= '2019'
            where contract_org  = '${clientName}'
            ${filters}
           `        
    } 

    findDistinctContractsByClient(clientName) {
        return this.query(
            `SELECT DISTINCT ON (contract_id) contract_id as contractId, contract_name as contractName from profile_v6 inner join specialty_v6 as specialty on "specialtyId" = specialty.id
                where contract_org = $1 
                and specialty.acceptable = true
                and corrected_hcc = true
                and contract_id is not null
                and contract_name is not null`
            , [clientName]
        )
    }

    findDistinctContractsByClientUsingView(clientName) {
        return this.query(
            `SELECT contract_id as contractId, contract_name as contractName, encode(logo, 'base64') as logo from view_client_contracts
                where contract_org = $1 `
            , [clientName]
        )
    }

    findAllClients() {
        return this.query(
            `SELECT DISTINCT ON (contract_org) contract_org as contractOrg from profile_v6 
                inner join specialty_v6 as specialty on "specialtyId" = specialty.id
                WHERE specialty.acceptable = true
                AND contract_org IS NOT NULL`
            , []
        )
    }

    findDistinctContracts() {
        return this.query(
            `SELECT DISTINCT ON (contract_name) contract_name, contract_id, plan_type from profile_v6 
                inner join specialty_v6 as specialty on "specialtyId" = specialty.id
                WHERE specialty.acceptable = true
                AND contract_id is not null
                AND contract_name is not null`
            , []
        )
    }

    findContractRaf(clientName: string, contractId: string, isPCP: string, isSpecialist: string) {
        return this.query(
            ` select distinct dash.current_raf_score
            , dash.suspected_raf_score
            , dash.suspected_raf_score - dash.current_raf_score as aud_raf_diff
            , dash.rev_current_raf_score
            , dash.rev_suspected_raf_score
            , dash.rev_suspected_raf_score - dash.rev_current_raf_score as rev_raf_diff
            , dash.avg_pat_count
            , dash.sum_patients
            , dash.provider_count
            , dash.num_contracts
            , dash.avg_raf
            , sum(current_raf_revenue) over () as current_raf_revenue
            , sum(suspect_raf_revenue) over () as suspect_raf_revenue
            , sum(suspect_raf_revenue) over () - sum(current_raf_revenue) over () as rev_diff
            from
            (
               select aud.*, pat.*, rev.*, patients.*, client_contracts_and_providers.*
                 , 800 * rev.total_patients * 10.5 * rev.avg_hcc_score as current_raf_revenue
                 , 800 * rev.total_patients * 10.5 * rev.glavg as suspect_raf_revenue
               from
               (select distinct
                   	CAST(avg(e.avg_hcc_score) over () as DECIMAL(18,10)) as current_raf_score
                   ,CAST(sum(e.mean) over () / count(e.provider_specialty) over () as DECIMAL(18,10)) as suspected_raf_score
                   ,avg_raf
                   from
                       (
                           select d.*
                           from
                         (
                           select c.*
                               ,percent_rank () over (order by netZScore) as pct_rank
                               ,percent_rank () over (order by globZScore) as glob_pct_rank
                           from
                            (
                               select b.*
                               ,case 
									when stddev = 0 then 0
									else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
								 end as netZScore
								,case
									when glstddevpop = 0. then 0
									else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
								 end as globZScore
                               from
                               (
                                   select
                                       avg_hcc_score
                                       , glavg
                                       , glstddevpop
                                       , provider_specialty
                                       , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                	   , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                                       , avg(avg_hcc_score) over () as avg_raf
                                   from
                                   view_zscores a
                                   where contract_org = $1
                                   and ($2::text is null or contract_id = $2::text)
                                   and ($3::text is null or is_pcp = $3::boolean)
                                   and ($4::text is null or is_specialist = $4::boolean)
                               ) b
                           ) c
                       ) d
                       where pct_rank >= 0.75
                    ) e
               ) aud
               ,
               (
                   select e.*
                       , CAST(avg(e.avg_hcc_score) over () as DECIMAL(18,10)) as rev_current_raf_score
                       , CAST(sum(e.mean) over () / count(e.provider_specialty) over () as DECIMAL(18,10)) as rev_suspected_raf_score
                   from
                       (
                           select d.*
                           from
                         (
                           select c.*
                               ,percent_rank () over (order by netZScore) as pct_rank
                               ,percent_rank () over (order by globZScore) as glob_pct_rank
                           from
                            (
                               select b.*
                               ,case 
									when stddev = 0 then 0
									else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
								 end as netZScore
								,case
									when glstddevpop = 0. then 0
									else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
								 end as globZScore
                               from
                               (
                                   select
                                       avg_hcc_score
                                       , glavg
                                       , glstddevpop
                                       , provider_specialty
                                       , provider_npi
                                       , total_patients
                                       , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                	   , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                                   from
                                   view_zscores a
                                   where contract_org = $1
                                   and ($2::text is null or contract_id = $2::text)
                                   and ($3::text is null or is_pcp = $3::boolean)
                                   and ($4::text is null or is_specialist = $4::boolean)
                               ) b
                           ) c
                       ) d
                   where pct_rank <= 0.25
                    ) e
               ) rev
               ,
               (select avg(total_patients) as avg_pat_count
                from
                view_zscores b
                    where contract_org = $1
                    and ($2::text is null or contract_id = $2::text)
                    and ($3::text is null or is_pcp = $3::boolean)
                    and ($4::text is null or is_specialist = $4::boolean)
                ) pat
               ,
               (
                   select distinct c.tot_patients as sum_patients
                       from
                       (select b.*
                           ,sum(sum_patients) over () as tot_patients
                       from
                           view_patients b
                           where contract_org = $1
                           and ($2::text is null or contract_id = $2::text)
                           and ($3::text is null or is_pcp = $3::boolean)
                           and ($4::text is null or is_specialist = $4::boolean)
                        ) c
               ) patients,
               (
                SELECT 
                    count(DISTINCT provider_npi) AS provider_count,
                    count(DISTINCT contract_id) AS num_contracts
                FROM view_client_contracts_and_providers
                WHERE contract_org = $1
                AND ($2::text is null or contract_id = $2::text)
                AND ($3::text is null or is_pcp = $3::boolean)
                AND ($4::text is null or is_specialist = $4::boolean)
               )client_contracts_and_providers 
            )dash
            `,
            [clientName, contractId, isPCP, isSpecialist]
        );  
    }

    findAvgHccScores(clientName: string, isPCP: string, isSpecialist: string) {
        return this.query(
            `select avg_aud.*, netZScores.*
            from
            (
                select CAST(avg(netZScore) over () as DECIMAL(18,10)) as avg_score
                from
                (
                    select c.*
                        ,percent_rank () over (order by netZScore) as pct_rank
                    from
                    (
                        select b.*
                    		,case
								when stddev = 0 then 0
								else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
							 end as netZScore
                        from
                        (
                            select *
                                , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                            from
                            view_zscores a
                            where contract_org = $1
                            and ($2::text is null or is_pcp = $2::boolean)
                            and ($3::text is null or is_specialist = $3::boolean)
                        ) b
                        order by netZScore
                    ) c
                ) d
                where pct_rank >= 0.75
                limit 1
            ) avg_aud
            ,
            (
                select c.*
                , percent_rank() over (order by netZScore) as pct_rank
                from
                (
                    select 
						case 
							when stddev = 0 then 0
							else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
						 end as netZScore
                    from
                    (
                        select avg_hcc_score
                            , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                            , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                        from
                        view_zscores a
                        where contract_org = $1
                        and ($2::text is null or is_pcp = $2::boolean)
                        and ($3::text is null or is_specialist = $3::boolean)
                    ) b
                    order by netZScore
                ) c
                order by netZScore desc
            ) netZScores`
            , [clientName, isPCP, isSpecialist]
        )
    }

    findAvgHccScoresUsingView(clientName, isPCP: string, isSpecialist: string) {
        return this.query(
            `SELECT AVG_HCC_SCORE FROM view_avg_hcc_scores 
                where contract_org = $1 
                and ($2::text is null or is_pcp = $2::boolean)
                and ($3::text is null or is_specialist = $3::boolean)
                ORDER BY avg_hcc_score desc`
            , [clientName, isPCP, isSpecialist]
        )
    }

    getContractRiskOfAuditTableData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select e.*
            ,avg(e.avg_hcc_score) over () as current_raf_score
            ,sum(e.mean) over () / count(e.provider_specialty) over () as suspected_raf_score
            from
                (
                    select d.*
                    from
                (
                    select c.*
                        ,percent_rank () over (order by netZScore) as pct_rank
                        ,percent_rank () over (order by globZScore) as glob_pct_rank
                    from
                    (
                        select b.*
						,case 
							when stddev = 0 then 0
							else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
						 end as netZScore
						,case
							when glstddevpop = 0. then 0
							else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
						 end as globZScore
                        from
                        (
                            select *
                                , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                            from
                            view_zscores a
                            where contract_org = $1
                            and ($2::text is null or contract_id = $2::text)
                            and ($3::text is null or provider_specialty = $3::text)
                            and ($4::text is null or region = $4::text)
                            and ($5::text is null or provider_state = $5::text)
                            and ($6::text is null or is_pcp = $6::boolean)
                            and ($7::text is null or is_specialist = $7::boolean)
                        ) b
                        order by netZScore
                    ) c
                ) d
            where pct_rank >= 0.75
            ) e
            order by avg_hcc_score desc
            `,
            [clientName, contractId, providerSpecialty, region, providerState, isPCP, isSpecialist]
        );  
    }

    getContractPotentialRevenueTableData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select e.*
            ,avg(e.avg_hcc_score) over () as current_raf_score
            ,sum(e.mean) over () / count(e.provider_specialty) over () as suspected_raf_score
            from
                (
                    select d.*
                    from
                (
                    select c.*
                        ,percent_rank () over (order by netZScore) as pct_rank
                        ,percent_rank () over (order by globZScore) as glob_pct_rank
                    from
                    (
                        select b.*
						,case 
							when stddev = 0 then 0
							else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
						 end as netZScore
						,case
							when glstddevpop = 0. then 0
							else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
						 end as globZScore
                        from
                        (
                            select *
                                , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                            from
                            view_zscores a
                            where contract_org = $1
                            and ($2::text is null or contract_id = $2::text)
                            and ($3::text is null or provider_specialty = $3::text)
                            and ($4::text is null or region = $4::text)
                            and ($5::text is null or provider_state = $5::text)
                            and ($6::text is null or is_pcp = $6::boolean)
                            and ($7::text is null or is_specialist = $7::boolean)
                        ) b
                        order by netZScore
                    ) c
                ) d
            where pct_rank <= 0.25
            ) e
            order by avg_hcc_score desc
            `,
            [clientName, contractId, providerSpecialty, region, providerState, isPCP, isSpecialist]
        );  
    }

    getAudIcdReportsData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        providerNpi: string,
        orderBy: string,
        order: string,
        page: number,
        isPCP: string, 
        isSpecialist: string) {
        return this.query(
          `select *, count(*) over () as total
          from
          (select distinct icd_code
            , icd_desc
            , year
            , prov_count
            , total_org_providers
            , total_bene_count
            , prov_bene_count
            , (prov_count::float / total_org_providers::float)*100 as prov_pct
		    , (prov_bene_count::float / total_bene_count::float)*100 as bene_pct
            , percent_rank() over (order by prov_count) as pct_rank
          from
              (select f.*
              ,sum(bene_cnt) over () total_bene_count
              ,sum(bene_cnt) over (partition by icd_code, year) prov_bene_count
              ,count(provider_npi) over (partition by icd_code, year) prov_count
              ,count(provider_npi) over () total_org_providers
                from
                (select distinct provider_npi,
                        provider_name,
                        provider_specialty,
                        provider_state,
                        region,
                        icd.year,
                        icd.icd_code,
                        icd.icd_desc,
                           icd.bene_cnt
                            from
                                (
                                    select d.*
                                    from
                                (
                                   ${this.innerQuery}
                                ) d
                            where pct_rank >= 0.75
                            ) e
                            JOIN icd_npi_network icd
                                on e.provider_npi = icd.fk_provider_id
                                where icd.icd_code is not null
                                and icd_desc is not null
                                and icd_code in (
                                    select distinct diagnosis_code from medicare_model_mapping
                                    where year <= '2019')
                                and year  <= '2019'
                                and ($6::integer is null or year = $6::integer)
                                and ($7::text is null or is_pcp = $7::boolean)
                                and ($8::text is null or is_specialist = $8::boolean)
                 ) f
                order by prov_count desc
              )g
              where ($9::bigint is null or provider_npi = $9::bigint)
          ) h
          where pct_rank >= 0.10
          and icd_code not in (select icd_code from overcoded_icds)
          order by ${order} ${orderBy} nulls last
          limit 15
          offset ${page-1} * 15
          `,
          [clientName, contractId, providerSpecialty, region, providerState, year, isPCP, isSpecialist, providerNpi]
        ); 
    }

    getAllNetworkReportIcds(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        orderBy: string,
        order: string,
        page: number,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select *, count(*) over () as total
            from
            (select distinct icd_code
              , icd_desc
              , year
              , prov_count
              , prov_bene_count
              , total_org_providers
			  , total_bene_count
              , (prov_count::float / total_org_providers::float)*100 as prov_pct
		      , (prov_bene_count::float / total_bene_count::float)*100 as bene_pct
              , percent_rank() over (order by prov_count) as pct_rank
            from
                (select *
                ,sum(bene_cnt) over () total_bene_count
                ,sum(bene_cnt) over (partition by icd_code, year) prov_bene_count
                ,count(provider_npi) over (partition by icd_code, year) prov_count
                ,count(provider_npi) over () total_org_providers
                from
                    (select distinct provider_npi,
                                  provider_name,
                                  provider_specialty,
                                  provider_state,
                                  region,
                                  contract_org,
                                  icd.year,
                                  icd.icd_code,
                                  icd.icd_desc,
                                  icd.bene_cnt
                      from view_zscores a
                      JOIN icd_npi_network icd
                              on a.provider_npi = icd.fk_provider_id
                              where contract_org = $1
                               and ($2::text is null or contract_id = $2::text)
                              and ($3::text is null or provider_specialty = $3::text)
                              and ($4::text is null or region = $4::text)
                              and ($5::text is null or provider_state = $5::text)
                              and icd.icd_code is not null
                              and icd_desc is not null
                              and icd_code in (
                                select distinct diagnosis_code from medicare_model_mapping
                                where year <= '2019')
                              and icd.year  <= '2019'
                              and ($6::integer is null or year = $6::integer)
                              and ($7::text is null or is_pcp = $7::boolean)
                              and ($8::text is null or is_specialist = $8::boolean)
                    ) b
                 ) c
             ) d
            where pct_rank >= 0.10
            and icd_code not in (select icd_code from overcoded_icds)
            order by ${order} ${orderBy} nulls last
            limit 15
            offset ${page-1} * 15;
            `
            ,[clientName, contractId, providerSpecialty, region, providerState, year, isPCP, isSpecialist]
        )
    }

    getTopIcdsNotInBottom25(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        page: number,
        order: string,
        orderBy: string,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select *, count(*) over () as total
            from
            (select distinct icd_code
              , icd_desc
              , year
              , prov_count
              , prov_bene_count
              , total_org_providers
			  , total_bene_count
              , (prov_count::float / total_org_providers::float)*100 as prov_pct
		      , (prov_bene_count::float / total_bene_count::float)*100 as bene_pct
              , percent_rank() over (order by prov_count) as pct_rank
            from
                (select *
                    ,sum(bene_cnt) over () total_bene_count
                    ,sum(bene_cnt) over (partition by icd_code, year) prov_bene_count
                    ,count(provider_npi) over (partition by icd_code, year) prov_count
                    ,count(provider_npi) over () total_org_providers
                from
                    (select distinct provider_npi,
                                  provider_name,
                                  provider_specialty,
                                  region,
                                  contract_org,
                                  icd.year,
                                  icd.icd_code,
                                  icd.icd_desc,
                                  icd.bene_cnt
                      from view_zscores a
                      JOIN icd_npi_network icd
                              on a.provider_npi = icd.fk_provider_id
                              where contract_org = $1
                              and ($2::text is null or contract_id = $2::text)
                              and ($3::text is null or provider_specialty = $3::text)
                              and ($4::text is null or region = $4::text)
                              and ($5::text is null or provider_state = $5::text)
                              and icd.icd_code is not null
                              and icd_desc is not null
                              and icd_code in (
                                select distinct diagnosis_code from medicare_model_mapping
                                where year <= '2019')
                              and icd.year <= '2019'
                              and ($6::integer is null or year = $6::integer)
                              and ($7::text is null or is_pcp = $7::boolean)
                              and ($8::text is null or is_specialist = $8::boolean)
                    ) b
                 ) c
             ) d
            where pct_rank >= 0.10
            and icd_code not in
            (select distinct icd_code
            from
            (select f.*
            ,sum(bene_cnt) over (partition by icd_code) prov_bene_count
            ,count(provider_npi) over (partition by icd_code) prov_count
            from
                (select distinct provider_npi,
                    provider_name,
                    provider_specialty,
                    region,
                    icd.year,
                    icd.icd_code,
                    icd.icd_desc,
                    icd.bene_cnt
                from
                    (
                      select d.*
                      from
                        (
                          ${this.innerQuery}
                        ) d
                    where pct_rank <= 0.25
                    ) e
                JOIN icd_npi_network icd
                on e.provider_npi = icd.fk_provider_id
                where icd.icd_code is not null
                and icd.icd_desc is not null
                and icd_code in (
                    select distinct diagnosis_code from medicare_model_mapping
                    where year <= '2019')
                and icd.year <= '2019'
                ) f
            order by prov_count desc
            )g)
            and icd_code not in (select icd_code from overcoded_icds)
            order by ${order} ${orderBy} nulls last
            limit 15
            offset ${page-1} * 15`,
            [clientName, contractId, providerSpecialty, region, providerState, year, isPCP, isSpecialist, ]
        )
    }

    getHccRepoortData( clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        page: number,
        order: string,
        orderBy: string,
        isPCP: string, 
        isSpecialist: string,
        version: string,
        peerName: string) {
        return this.query(
            `select *
            , count(*) over () as total
            from
            (select *
                , case
                 when 
                 tot_bene_cnt != 0
                 then (hcc_vcount::float/tot_bene_cnt::float) * 100
                 else 0
                 end as hcc_vcount_pct
                , case
                 when 
                 tot_bene_cnt_peer != 0
                 then (hcc_vcount_peer::float/tot_bene_cnt_peer::float) * 100
                 else 0
                 end as hcc_vcount_peer_pct
                , case 
                 when
                 sum(hcc_vcount) over () != 0
                 then percent_rank() over (order by hcc_vcount)
                 else percent_rank() over (order by hcc_vcount_peer)
                 end as pct_rank
                from
                (select distinct hcc_version as hcc
                     ,sum(bene_cnt) over (partition by hcc_version) as hcc_vcount
                     ,sum(bene_cnt_peer) over (partition by hcc_version) as hcc_vcount_peer
                      ,sum(bene_cnt) over () as tot_bene_cnt
                      ,sum(bene_cnt_peer) over () as tot_bene_cnt_peer
                    ,hccYear
                    ,description
            from
                (
                    ${this.getHccInnerQuery(version, false, clientName)}
                    ${peerName ? `union
                        ${this.getHccInnerQuery(version, true, peerName) }` : ''}
                ) b
              ) c
             order by pct_rank desc
            ) d
            where pct_rank >= 0.60
            order by ${order} ${orderBy}, hcc nulls last
            limit 15
            offset ${page-1} * 15`,
            [contractId, providerSpecialty, region, providerState, year,  isPCP, isSpecialist]
        )
    }

    getOneAudIcd(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        icdCode: string,
        page: number,
        isPCP: string, 
        isSpecialist: string) {
        return this.query(
          `select *, count(*) over () as total
          from
          (select *
           ,percent_rank() over (order by prov_count) as pct_rank
          from
              (select f.*
              ,bene_cnt as prov_bene_count
              ,count(provider_npi) over (partition by icd_code) prov_count
                from
                (select distinct provider_npi,
                        provider_name,
                        provider_specialty,
                        provider_state,
                        region,
                        icd.year,
                        icd.icd_code,
                        icd.icd_desc,
                           icd.bene_cnt
                            from
                                (
                                    select d.*
                                    from
                                (
                                    ${this.innerQuery}
                                ) d
                            where pct_rank >= 0.75
                            ) e
                            JOIN icd_npi_network icd
                                on e.provider_npi = icd.fk_provider_id
                                where icd.icd_code is not null
                                and icd_desc is not null
                                and icd_code in (
                                    select distinct diagnosis_code from medicare_model_mapping
                                    where year <= '2019')
                                and year  <= '2019'
                                and ($6::integer is null or year = $6::integer)
                                and ($7::text is null or is_pcp = $7::boolean)
                                and ($8::text is null or is_specialist = $8::boolean)
                 ) f
                order by prov_count desc
              )g
          ) h
          where pct_rank >= 0.10
          and icd_code = '${icdCode}'
          order by year desc, prov_count desc nulls last
          limit 15
          offset ${page-1} * 15
          `,
          [clientName, contractId, providerSpecialty, region, providerState, year, isPCP, isSpecialist]
        ); 
    }

    getOneIcdfromAllNetworks(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        icdCode: string,
        page: number,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select *, count(*) over () as total
            from
            (select *
              , percent_rank() over (order by prov_count) as pct_rank
            from
                (select *
                ,bene_cnt as prov_bene_count
                ,count(provider_npi) over (partition by icd_code) prov_count
                from
                    (select distinct provider_npi,
                                  provider_name,
                                  provider_specialty,
                                  provider_state,
                                  region,
                                  icd.year,
                                  icd.icd_code,
                                  icd.icd_desc,
                                  icd.bene_cnt
                      from view_zscores a
                      JOIN icd_npi_network icd
                              on a.provider_npi = icd.fk_provider_id
                              where contract_org = $1
                               and ($2::text is null or contract_id = $2::text)
                              and ($3::text is null or provider_specialty = $3::text)
                              and ($4::text is null or region = $4::text)
                              and ($5::text is null or provider_state = $5::text)
                              and icd.icd_code is not null
                              and icd_desc is not null
                              and icd_code in (
                                select distinct diagnosis_code from medicare_model_mapping
                                where year <= '2019')
                              and icd.year  <= '2019'
                              and ($6::integer is null or year = $6::integer)
                              and ($7::text is null or is_pcp = $7::boolean)
                              and ($8::text is null or is_specialist = $8::boolean)
                    ) b
                 ) c
             ) d
            where pct_rank >= 0.10
            and icd_code = '${icdCode}'
            order by year desc, prov_count desc nulls last
            limit 15
            offset ${page-1} * 15;
            `
            ,[clientName, contractId, providerSpecialty, region, providerState, year, isPCP, isSpecialist]
        )
    }

    getProvOverlap(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        page: number,
        order: string,
        orderBy: string,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select *, count(*) over () as total
            from
            (select distinct provider_npi
              , provider_name
              from
              (select distinct provider_npi
                , provider_name
                , percent_rank() over (order by prov_count) as pct_rank
              from
                  (select f.*
                  ,sum(bene_cnt) over (partition by icd_code) prov_bene_count
                  ,count(provider_npi) over (partition by icd_code) prov_count
                    from
                    (select distinct provider_npi,
                            provider_name,
                            provider_specialty,
                            provider_state,
                            region,
                            icd.year,
                            icd.icd_code,
                            icd.icd_desc,
                               icd.bene_cnt
                                from
                                    (
                                        select d.*
                                        from
                                    (
                                      ${this.innerQuery}
                                    ) d
                                where pct_rank >= 0.75
                                ) e
                                JOIN icd_npi_network icd
                                    on e.provider_npi = icd.fk_provider_id
                                    where icd.icd_code is not null
                                    and icd_desc is not null
                                    and icd_code in (
                                        select distinct diagnosis_code from medicare_model_mapping
                                        where year <= '2019')
                                    and year  <= '2019'
                                    and ($6::integer is null or year = $6::integer)
                              and ($7::text is null or is_pcp = $7::boolean)
                              and ($8::text is null or is_specialist = $8::boolean)
                     ) f
                    order by prov_count desc
                  )g
              ) h
              where pct_rank >= 0.10
            ) i
            order by ${order} ${orderBy}, provider_name nulls last
            limit 15
            offset ${page-1} * 15`,
            [clientName, contractId, providerSpecialty, region, providerState, year, isPCP, isSpecialist]
        )
    }

    getProvOverlapIcds(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        year: string,
        providerNpi: string,
        page: number,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select *, count(*) over () as total
            from
              (select distinct icd_code
              , icd_desc
              , year
              , contract_org
              , sum(bene_cnt) over (partition by icd_code, icd_desc, year) bene_cnt 
              from vw_contract_icds
              where contract_org != $1 
              and ($6::integer is null or year = $6::integer)
              and ($7::bigint is null or provider_npi = $7::bigint)
              and ($8::text is null or is_pcp = $8::boolean)
              and ($9::text is null or is_specialist = $9::boolean)
              and icd_code not in
              (select distinct icd_code
                from
                (select distinct icd_code
                  , provider_npi
                  , percent_rank() over (order by prov_count) as pct_rank
                from
                    (select f.*
                    ,count(provider_npi) over (partition by icd_code) prov_count
                      from
                      (select distinct provider_npi,
                              provider_name,
                              provider_specialty,
                              provider_state,
                              region,
                              icd.year,
                              icd.icd_code,
                              icd.icd_desc
                                  from
                                      (
                                          select d.*
                                          from
                                      (
                                        ${this.innerQuery}
                                      ) d
                                  where pct_rank >= 0.75
                                  ) e
                                  JOIN icd_npi_network icd
                                      on e.provider_npi = icd.fk_provider_id
                                      where icd.icd_code is not null
                                      and icd_desc is not null
                                      and icd_code in (
                                          select distinct diagnosis_code from medicare_model_mapping
                                          where year <= '2019')
                                      and year  <= '2019'
                                      and ($6::integer is null or year = $6::integer)
                                      and ($8::text is null or is_pcp = $8::boolean)
                                      and ($9::text is null or is_specialist = $9::boolean)
                       ) f
                      order by prov_count desc
                    )g
                  where ($7::bigint is null or provider_npi = $7::bigint)
                ) h
                where pct_rank >= 0.10
              ) 
          ) i
          where icd_code not in (select icd_code from overcoded_icds)
          order by bene_cnt desc, contract_org nulls last
          limit 15
          offset ${page-1} * 15
          `,
            [clientName, contractId, providerSpecialty, region, providerState, year, providerNpi, isPCP, isSpecialist]
        )
    }

    getAudHeatMapData (
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select distinct fips_code,
            count(provider_npi) over (partition by fips_code) prov_count
            , net_zscore as value
            from
            (select distinct fips_code
                , provider_npi
                , CAST(avg(netZScore) over (partition by fips_code) as DECIMAL(18,2)) net_zscore
                from
                (select distinct provider_npi,
                        provider_name,
                        provider_specialty,
                        provider_state,
                        region,
                        addr.fips_code,
                         netZScore
                            from
                                (
                                    select d.*
                                    from
                                (
                                   select c.*
                                    ,percent_rank () over (order by netZScore) as pct_rank
                                    ,percent_rank () over (order by globZScore) as glob_pct_rank
                                    from
                                    (
                                        select b.*
                                        ,case 
                                            when stddev = 0 then 0
                                            else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
                                        end as netZScore
                                        ,case
                                            when glstddevpop = 0. then 0
                                            else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
                                        end as globZScore
                                        from
                                        (
                                            select *
                                                , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                                , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                                            from
                                            view_zscores a
                                            where contract_org = $1
                                            and ($2::text is null or contract_id = $2::text)
                                            and ($3::text is null or provider_specialty = $3::text)
                                            and ($4::text is null or region = $4::text)
                                            and ($5::text is null or provider_state = $5::text)
                                            and ($6::text is null or is_pcp = $6::boolean)
                                            and ($7::text is null or is_specialist = $7::boolean)
                                        ) b
                                        order by netZScore desc
                                    ) c
                                ) d
                            where pct_rank >= 0.75
                            ) e
                            JOIN npi_registry_address addr
                             on e.provider_npi = addr.npi
                             where addr.fips_code is not null
                             and addr.fips_code != '0'
                 ) f
             ) g
             order by net_zscore desc
             `,
            [clientName, contractId, providerSpecialty, region, providerState, isPCP, isSpecialist]
        )
    }

    getClientProvHeatMapData (
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
    ) {
        return this.query(
            `select *
            from
            (select distinct fips_code,
                count(provider_npi) over (partition by fips_code) as value
                from
                view_zscores a
                JOIN npi_registry_address addr
                on a.provider_npi = addr.npi
                and addr.fips_code is not null
                and addr.fips_code != '0'
                where contract_org = $1
                and ($2::text is null or contract_id = $2::text)
                and ($3::text is null or provider_specialty = $3::text)
                and ($4::text is null or region = $4::text)
                and ($5::text is null or provider_state = $5::text)
             ) b
            order by value desc
            `,
            [clientName, contractId, providerSpecialty, region, providerState]
        )
    }

    getRevLossHeatMapData (
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        providerState: string,
        region: string,
        isPCP: string, 
        isSpecialist: string
    ) {
        return this.query(
            `select distinct fips_code,
            count(provider_npi) over (partition by fips_code) prov_count
            , net_zscore as value
            from
            (select distinct fips_code
                , provider_npi
                , CAST(avg(netZScore) over (partition by fips_code) as DECIMAL(18,2)) net_zscore
                from
                (select distinct provider_npi,
                        provider_name,
                        provider_specialty,
                        provider_state,
                        region,
                        addr.fips_code,
                         netZScore
                            from
                                (
                                    select d.*
                                    from
                                (
                                   select c.*
                                    ,percent_rank () over (order by netZScore) as pct_rank
                                    ,percent_rank () over (order by globZScore) as glob_pct_rank
                                    from
                                    (
                                        select b.*
                                        ,case 
                                            when stddev = 0 then 0
                                            else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
                                        end as netZScore
                                        ,case
                                            when glstddevpop = 0. then 0
                                            else CAST((avg_hcc_score - glavg)/glstddevpop as DECIMAL(18, 10)) 
                                        end as globZScore
                                        from
                                        (
                                            select *
                                                , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) as mean
                                                , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty) as DECIMAL(18, 10)) AS stddev
                                            from
                                            view_zscores a
                                            where contract_org = $1
                                            and ($2::text is null or contract_id = $2::text)
                                            and ($3::text is null or provider_specialty = $3::text)
                                            and ($4::text is null or region = $4::text)
                                            and ($5::text is null or provider_state = $5::text)
                                            and ($6::text is null or is_pcp = $6::boolean)
                                            and ($7::text is null or is_specialist = $7::boolean)
                                        ) b
                                        order by netZScore desc
                                    ) c
                                ) d
                            where pct_rank <= 0.25
                            ) e
                            JOIN npi_registry_address addr
                             on e.provider_npi = addr.npi
                             where addr.fips_code is not null
                             and addr.fips_code != '0'
                 ) f
             ) g
             order by net_zscore
             `,
            [clientName, contractId, providerSpecialty, region, providerState, isPCP, isSpecialist]
        )
    }

    getYearOverYearRafScores(contractOrg: string, contractId: string, isPCP: string, isSpecialist: string) {
        if (contractId != null){
            return this.query(
                `
                select dash.* from(
                    select aud.year, aud.aud_current_raf_score, rev.rev_current_raf_score, aud.avg_raf_contract as avg_raf, rev.rev_diff from
                    (
                        select distinct year, avg(current_raf_score) over (PARTITION BY contract_id, year) as aud_current_raf_score,avg_raf_contract
                        from view_calc_aud_scores_multiyear 
                        where contract_org = $1
                        and ($2::text is null or contract_id = $2::text)
                        and ($3::text is null or is_pcp = $3::boolean)
                        and ($4::text is null or is_specialist = $4::boolean)
                    ) aud inner join 
                    (
                        select distinct 
                            year, 
                            avg(rev_current_raf_score) over (PARTITION BY contract_id, year) as rev_current_raf_score,
                            avg_raf_contract,
                            sum(suspect_raf_revenue) over (partition by year) - sum(current_raf_revenue) over (partition by year) as rev_diff
                        from view_calc_rev_scores_multiyear 
                        where contract_org = $1
                        and ($2::text is null or contract_id = $2::text)
                        and ($3::text is null or is_pcp = $3::boolean)
                        and ($4::text is null or is_specialist = $4::boolean)
                    ) rev on aud.year = rev.year order by aud.year asc
                ) dash;
                `,
                [contractOrg, contractId, isPCP, isSpecialist]
            ); 
        }
        return this.query(
            `
            select dash.* from(
                select aud.year, aud.aud_current_raf_score, rev.rev_current_raf_score, aud.avg_raf, rev.rev_diff from
                (
                    select distinct year, avg(current_raf_score) over (PARTITION BY contract_org, year) as aud_current_raf_score,avg_raf
                    from view_calc_aud_scores_multiyear 
                    where contract_org = $1
                    and ($2::text is null or is_pcp = $2::boolean)
                    and ($3::text is null or is_specialist = $3::boolean)
                ) aud inner join 
                (
                    select distinct year
                    , rev_current_raf_score
                    , sum(suspect_raf_revenue) over (partition by year) - sum(current_raf_revenue) over (partition by year) as rev_diff
                    from
                        (
                            select year
                            , 800 * d.total_patients * 10.5 * d.avg_hcc_score as current_raf_revenue
                            , 800 * d.total_patients * 10.5 * d.glavg as suspect_raf_revenue
                            , avg(d.avg_hcc_score) over (partition by year) as rev_current_raf_score
                            , CAST(sum(d.mean) over (partition by year) / count(d.provider_specialty) over (partition by year) as DECIMAL(18,10)) as rev_suspected_raf_score
                            from
                          (
                            select c.*
                                ,percent_rank () over (order by netZScore) as pct_rank
                            from
                            (
                                select b.*
                                ,case 
                                     when stddev = 0 then 0
                                     else CAST((avg_hcc_score - mean)/stddev as DECIMAL(18, 10)) 
                                  end as netZScore
                                from
                                (
                                    select
                                         year
                                        , avg_hcc_score
                                        , glavg
                                        , provider_specialty
                                        , total_patients
                                        , CAST(avg(avg_hcc_score) OVER (partition by provider_specialty, year) as DECIMAL(18, 10)) as mean
                                        , CAST(stddev_pop(avg_hcc_score) OVER (partition by provider_specialty, year) as DECIMAL(18, 10)) AS stddev
                                    from
                                    view_raf_scores_multiyear a
                                    where contract_org = $1
                                    and ($2::text is null or is_pcp = $2::boolean)
                                    and ($3::text is null or is_specialist = $3::boolean)
                                ) b
                            ) c
                        ) d
                        where pct_rank <= 0.25
                     ) e
                ) rev on aud.year = rev.year order by aud.year asc
            ) dash;
            `,
            [contractOrg, isPCP, isSpecialist]
        );  
    }
    
}