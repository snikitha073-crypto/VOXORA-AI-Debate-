import { db } from 'hatchable';
export const access='user';
export const methods=['GET'];
export default async function(req,res){
 const q=await db.query(`SELECT p.username,p.display_name,p.avatar_choice,COUNT(d.id)::int AS debates,COALESCE(SUM(d.turns),0)::int AS turns,(COALESCE(SUM(d.turns),0)*10)::int AS xp FROM voxora_profiles p LEFT JOIN voxora_debates d ON d.user_id=p.user_id GROUP BY p.user_id,p.username,p.display_name,p.avatar_choice ORDER BY xp DESC,debates DESC LIMIT 100`);
 return res.json({leaders:q.rows});
}