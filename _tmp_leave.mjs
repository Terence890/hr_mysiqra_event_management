import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
const rows = await p.leaveRequest.findMany({ include:{ employee:{select:{firstName:true,lastName:true}}, leaveType:{select:{name:true}} }, orderBy:{createdAt:"desc"}, take:10 });
console.log(JSON.stringify(rows.map(r=>({id:r.id,status:r.status,employee:`${r.employee.firstName} ${r.employee.lastName}`,type:r.leaveType.name,days:String(r.totalDays),approverId:r.approverId})), null, 2));
await p.$disconnect();
