import { EntityRepository, Repository } from 'typeorm';
import { Profile } from '../domain/profile.entity';

@EntityRepository(Profile)
export class ProfileRepository extends Repository<Profile> {
    findByClient(clientName: string) {
        return this.createQueryBuilder('profile')
            .where('profile.contract_name like :clientName', { clientName: `%${clientName.toUpperCase()}%` })
            .distinctOn(['profile.contract_name'])
            .getMany();
    }

    findDistinctContracts() {
        return this.createQueryBuilder('profile')
            .select("profile.contract_id, profile.contract_name")
            .distinctOn(['profile.contract_name'])
            .getRawMany();
    }

    findAvgHccScores(clientName) {
        return this.query(
            'SELECT AVG_HCC_SCORE FROM profile where contract_name like $1 ORDER BY avg_hcc_score desc'
            , [`%${clientName.toUpperCase()}%`]
        )
    }

    findRafScores(clientName: string) {
        console.log(clientName);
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
              
             (SELECT AVG(A.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_name like $1 order by avg_hcc_score desc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_name like $1)) A ) curr
            ,
            (SELECT AVG(B.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_name like $1 order by avg_hcc_score asc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_name like $1)) B ) rev
            ,
             (SELECT AVG(avg_hcc_score) as suspected_raf_score from profile) sus
            ,
            (Select SUM(pat.total_pat) sum_patients from (SELECT SUM(total_patients) as total_pat FROM profile where contract_name like $1 GROUP BY contract_name) pat) totpat
            ,
            (SELECT COUNT(provider_npi) AS provider_count from profile where contract_name like $1) prov
            ,
            (SELECT AVG(enrollment) as average_pat_count from enrollment where contract_id in (SELECT DISTINCT(contract_id) as contract_ids from profile where contract_name like $1)) avgpat) dash
            `,
            [`%${clientName.toUpperCase()}%`]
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
              
             (SELECT AVG(A.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_name like $1 and contract_id = $2 order by avg_hcc_score desc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_name like $1 and contract_id = $2)) A ) curr
            ,
            (SELECT AVG(B.avg_hcc_score) AS current_raf_score from (SELECT AVG_HCC_SCORE FROM Profile where contract_name like $1 and contract_id = $2 order by avg_hcc_score asc
            limit (SELECT (count(*) * 0.25) AS current_raf_score from profile where contract_name like $1 and contract_id = $2)) B ) rev
            ,
             (SELECT AVG(avg_hcc_score) as suspected_raf_score from profile) sus
            ,
            (SELECT SUM(total_patients) as sum_patients FROM profile where contract_name like $1 and contract_id = $2 GROUP BY contract_name) totpat
            ,
            (SELECT COUNT(provider_npi) AS provider_count from profile where contract_name like $1 and contract_id = $2) prov
            ,
            (SELECT AVG(enrollment) as average_pat_count from enrollment where contract_id = $2) avgpat) dash
            `,
            [`%${clientName.toUpperCase()}%`, contractId]
        );  
    }
}
