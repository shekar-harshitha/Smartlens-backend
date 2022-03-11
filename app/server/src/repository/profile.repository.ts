import { EntityRepository, Repository } from 'typeorm';
import { Profile } from '../domain/profile.entity';

@EntityRepository(Profile)
export class ProfileRepository extends Repository<Profile> {
    findByClient(clientName: string) {
        return this.createQueryBuilder('profile')
            .select('profile.contract_id as contractId, profile.contract_name as contractName')
            .where('profile.contract_org like :clientName', { clientName: clientName })
            .distinctOn(['profile.contract_id'])
            .getRawMany();
    }

    findAllClients() {
        return this.createQueryBuilder('profile')
            .select('profile.contract_org as contractOrg')
            .where('profile.contract_org IS NOT NULL')
            .distinctOn(['profile.contract_org'])
            .getRawMany();
    }

    findDistinctContracts() {
        return this.createQueryBuilder('profile')
            .select("profile.contract_id, profile.contract_name")
            .distinctOn(['profile.contract_name'])
            .getRawMany();
    }

    findAvgHccScores(clientName) {
        return this.query(
            'SELECT AVG_HCC_SCORE FROM profile where contract_org = $1 ORDER BY avg_hcc_score desc'
            , [clientName]
        )
    }

    findAdminRafScores(contractOrg: string) {
        return this.query(
            `select distinct dash.*,
            dash.suspect_raf_revenue - dash.current_raf_revenue as rev_diff
         from
        (select aud.*
        , rev.*
        , totpat.*
        , prov.*
        , (750 * totpat.sum_patients * 10.5 * rev.rev_current_raf_score) as current_raf_revenue
        , (750 * totpat.sum_patients * 10.5 * aud.suspected_raf_score) as suspect_raf_revenue
        from
        (select distinct avg(current_raf_score) over () as current_raf_score
        , suspected_raf_score
        , avg(aud_raf_diff) over () as aud_raf_diff
        from view_calc_aud_scores 
          where contract_org = $1) aud
        ,
        (select distinct avg(rev_current_raf_score) as rev_current_raf_score
        , avg(rev_raf_diff) as rev_raf_diff
        from view_calc_rev_scores 
          where contract_org = $1) rev
        ,
        (select sum_patients
         , average_pat_count as avg_pat_count
             from view_calc_patient_stats
             where contract_org = $1) totpat
        ,
        (select sum(distinct provider_count) as provider_count
         , avg_raf
            from view_raf_scores
            where contract_org = $1
            group by avg_raf) prov
         ) dash
            `,
            [contractOrg]
        );  
    }

    findContractRaf(clientName: string, contractId: string) {
        return this.query(
            `select dash.*,
            dash.suspect_raf_revenue - dash.current_raf_revenue as rev_diff
         from
        (select aud.*
        , rev.*
        , totpat.*
        , prov.*
        , (750 * totpat.sum_patients * 10.5 * rev.rev_current_raf_score) as current_raf_revenue
        , (750 * totpat.sum_patients * 10.5 * aud.suspected_raf_score) as suspect_raf_revenue
        from
        (select distinct current_raf_score
        , suspected_raf_score
        , aud_raf_diff
        from view_calc_aud_scores 
          where contract_org = $1
          and contract_id = $2) aud
        ,
        (select distinct rev_current_raf_score
        , rev_raf_diff
        from view_calc_rev_scores 
          where contract_org = $1
          and contract_id = $2) rev
        ,
        (select cont_sum_patients as sum_patients
         , cont_average_pat_count as avg_pat_count
             from view_calc_patient_stats
             where contract_org = $1
            and contract_id = $2) totpat
        ,
        (select distinct provider_count
         , avg_raf
            from view_raf_scores
            where contract_org = $1
            and contract_id = $2) prov
         ) dash
            `,
            [clientName, contractId]
        );  
    }

    getClientRiskOfAuditTableData(clientName: string, region: string, specialty: string) {
        return this.query(
            `
            SELECT Zscores.id as id,
                Zscores.provider_npi as provider_npi,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.provider_npi, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, provider_npi, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) order by hcc_score desc) pr,
                    (select AVG(avg_hcc_score) as hcc_mean, stddev_pop(avg_hcc_score) as stddevpop from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) ) as clients_calcs,
                    (select AVG(avg_hcc_score) as glavg, stddev_pop(avg_hcc_score) as glstddevpop from profile where ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) ) as global_calcs
                ) test
            )Zscores order by avg_hcc_score desc
            LIMIT (SELECT cast((count(provider_npi) * 0.25) as integer) as count from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text));
            `,
            [clientName, region, specialty]
        );  
    }

    // ((test.hcc_score-min(test.hcc_score))/(max(test.hcc_score)-min(test.hcc_score)))
    //                   (select AVG(avg_hcc_score) as hcc_mean, stddev_pop(avg_hcc_score) as stddevpop from (sum(avg_hcc_score*total_patients)/sum(total_patients) as avg_hcc_score from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) ) as clients_calcs,


    getClientRiskOfAuditTableData_depr(clientName: string, region: string, specialty: string) {
        return this.query(
            `
            SELECT Zscores.id as provider_id,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore
            FROM(
                select test.id, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) order by hcc_score desc) pr,
                    (select AVG(mean_table.avg_hcc) as hcc_mean, stddev_pop(mean_table.avg_hcc) as stddevpop, var_pop(mean_table.avg_hcc) as varpop from 
                        (select AVG(avg_hcc_score) as avg_hcc, provider_npi from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) group by provider_npi) mean_table ) clients_calcs,
                    (select AVG(mean_table.avg_hcc) as glavg, stddev_pop(mean_table.avg_hcc) as glstddevpop, var_pop(mean_table.avg_hcc) as glvarpop from 
                    (select AVG(avg_hcc_score) as avg_hcc, provider_npi from profile where ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) group by provider_npi)as mean_table) as global_calcs
                ) test
            )Zscores order by avg_hcc_score desc
            LIMIT (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text));
            `,
            [clientName, region, specialty]
        );  
    }

    getContractRiskOfAuditTableData(clientName: string, contractId: string, region: string, specialty: string) {
        return this.query(
            `
            SELECT Zscores.id as id,
                Zscores.provider_npi as provider_npi,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.provider_npi, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, provider_npi, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) order by hcc_score desc) pr,
                    (select AVG(avg_hcc_score) as hcc_mean, stddev_pop(avg_hcc_score) as stddevpop from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) ) as clients_calcs,
                    (select AVG(avg_hcc_score) as glavg, stddev_pop(avg_hcc_score) as glstddevpop from profile where ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) ) as global_calcs
                ) test
            )Zscores order by avg_hcc_score desc
            LIMIT (SELECT cast((count(provider_npi) * 0.25) as integer) as count from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text));
            `,
            [clientName, contractId, region, specialty]
        );  
    }

    getClientPotentialRevenueTableData(clientName: string, region: string, specialty: string) {
        return this.query(
            `
            SELECT Zscores.id as id,
                Zscores.provider_npi as provider_npi,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.provider_npi, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, provider_npi, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) order by hcc_score asc) pr,
                    (select AVG(avg_hcc_score) as hcc_mean, stddev_pop(avg_hcc_score) as stddevpop from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) ) as clients_calcs,
                    (select AVG(avg_hcc_score) as glavg, stddev_pop(avg_hcc_score) as glstddevpop from profile where ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) ) as global_calcs
                ) test
            )Zscores order by avg_hcc_score asc
            LIMIT (SELECT cast((count(provider_npi) * 0.25) as integer) as count from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text));
            `,
            [clientName, region, specialty]
        );  
    }

    getContractPotentialRevenueTableData(clientName: string, contractId: string, region: string, specialty: string) {
        return this.query(
            `
            SELECT Zscores.id as id,
                Zscores.provider_npi as provider_npi,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.provider_npi, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, provider_npi, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) order by hcc_score asc) pr,
                    (select AVG(avg_hcc_score) as hcc_mean, stddev_pop(avg_hcc_score) as stddevpop from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) ) as clients_calcs,
                    (select AVG(avg_hcc_score) as glavg, stddev_pop(avg_hcc_score) as glstddevpop from profile where ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) ) as global_calcs
                ) test
            )Zscores order by avg_hcc_score asc
            LIMIT (SELECT cast((count(provider_npi) * 0.25) as integer) from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text));
            `,
            [clientName, contractId, region, specialty]
        );  
    }
}