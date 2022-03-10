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
            `select dash.*, 
            dash.current_raf_score - dash.suspected_raf_score as aud_raf_diff,
            dash.suspected_raf_score - dash.rev_current_raf_score as rev_raf_diff,
            dash.suspect_raf_revenue - dash.current_raf_revenue as rev_diff
            from (Select 
             curr.current_raf_score, 
             sus.suspected_raf_score, 
             totpat.sum_patients, 
             prov.provider_count,
             ROUND(avgpat.average_pat_count) as avg_pat_count,
             rev.current_raf_score as rev_current_raf_score,
             (750 * totpat.sum_patients * 10.5 * rev.current_raf_score) as current_raf_revenue,
             (750 * totpat.sum_patients * 10.5 * sus.suspected_raf_score) as suspect_raf_revenue
             from 
              
             (SELECT AVG(A.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_org = $1 order by avg_hcc_score desc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_org = $1)) A ) curr
            ,
            (SELECT AVG(B.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_org = $1 order by avg_hcc_score asc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_org = $1)) B ) rev
            ,
             (SELECT AVG(avg_hcc_score) as suspected_raf_score from profile) sus
            ,
            (Select sum(avg_enrollment) as sum_patients from (Select county, ROUND(AVG(enrollment)) AS avg_enrollment from plan_enrollment where contract_id in 
            (SELECT DISTINCT contract_id FROM profile where contract_org = $1) GROUP BY county)avgenr ) totpat
            ,
            (SELECT COUNT(provider_npi) AS provider_count from profile where contract_org = $1) prov
            ,
            (SELECT AVG(enrollment) as average_pat_count from enrollment where contract_id in (SELECT DISTINCT(contract_id) as contract_ids from profile where contract_org = $1)) avgpat) dash
            `,
            [contractOrg]
        );  
    }

    findContractRaf(clientName: string, contractId: string) {
        return this.query(
            `select dash.*, 
            dash.current_raf_score - dash.suspected_raf_score as aud_raf_diff,
            dash.suspected_raf_score - dash.rev_current_raf_score as rev_raf_diff,
            dash.suspect_raf_revenue - dash.current_raf_revenue as rev_diff
            from (Select 
             curr.current_raf_score, 
             sus.suspected_raf_score,
             totpat.sum_patients, 
             prov.provider_count,
             ROUND(avgpat.average_pat_count) as avg_pat_count,
             rev.current_raf_score as rev_current_raf_score,
             (750 * totpat.sum_patients * 10.5 * rev.current_raf_score) as current_raf_revenue,
             (750 * totpat.sum_patients * 10.5 * sus.suspected_raf_score) as suspect_raf_revenue
             from 
              
             (SELECT AVG(A.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_org = $1 and contract_id = $2 order by avg_hcc_score desc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_org = $1 and contract_id = $2)) A ) curr
            ,
            (SELECT AVG(B.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_org = $1 and contract_id = $2 order by avg_hcc_score asc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_org = $1 and contract_id = $2)) B ) rev
            ,
             (SELECT AVG(avg_hcc_score) as suspected_raf_score from profile) sus
            ,
            (Select sum(avg_enrollment) as sum_patients from (Select county, ROUND(AVG(enrollment)) AS avg_enrollment from plan_enrollment where contract_id = 
            (SELECT DISTINCT contract_id FROM profile where contract_org = $1 and contract_id = $2) GROUP BY county)avgenr ) totpat
            ,
            (SELECT COUNT(provider_npi) AS provider_count from profile where contract_org = $1 and contract_id = $2) prov
            ,
            (SELECT AVG(enrollment) as average_pat_count from enrollment where contract_id = $2) avgpat) dash
            `,
            [clientName, contractId]
        );  
    }

    getClientRiskOfAuditTableData(clientName: string, region: string, specialty: string) {
        return this.query(
            `
            SELECT Zscores.id as provider_id,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) order by hcc_score desc) pr,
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
            SELECT Zscores.id as provider_id,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) order by hcc_score desc) pr,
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
            SELECT Zscores.id as provider_id,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.hcc_mean, test.stddevpop, test.id, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or provider_state = $2::text) and ($3::text is null or provider_specialty = $3::text) order by hcc_score asc) pr,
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
            SELECT Zscores.id as provider_id,
                Zscores.provider_name as provider_name,
                Zscores.avg_hcc_score as avg_hcc_score,
                Zscores.provider_specialty as provider_specialty,
                Zscores.provider_state as provider_state,
                Zscores.netZScore as netZScore,
                Zscores.globZScore as globZScore,
                Zscores.hcc_mean as mean,
                Zscores.stddevpop as stddev
            FROM(
                select test.id, test.hcc_score as avg_hcc_score, test.provider_name, test.provider_state, test.provider_specialty, ((test.hcc_score - test.hcc_mean)/test.stddevpop) as netZScore, ((test.hcc_score - test.glavg)/test.glstddevpop) as globZScore from (
                    select clients_calcs.*, global_calcs.*, pr.*  from 
                    (select id as id, avg_hcc_score as hcc_score, provider_name, provider_state as provider_state, provider_specialty as provider_specialty from profile where contract_org = $1 and ($2::text is null or contract_id = $2::text) and ($3::text is null or provider_state = $3::text) and ($4::text is null or provider_specialty = $4::text) order by hcc_score asc) pr,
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
