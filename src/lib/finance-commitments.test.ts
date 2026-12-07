import {describe,expect,it} from 'vitest'
import {summarizeMoneySystems,type MoneySystemSnapshot} from './finance-commitments'
const sample:MoneySystemSnapshot={accounts:[{id:'a',openingBalance:1000},{id:'b',openingBalance:500}],accountEntries:[{accountId:'a',kind:'Income',amount:200},{accountId:'a',kind:'Transfer out',amount:100},{accountId:'b',kind:'Transfer in',amount:100}],subscriptions:[{id:'s1',provider:'Weekly',amount:120,cycle:'Weekly',renewal:'2026-12-10',active:true},{id:'s2',provider:'Annual',amount:1200,cycle:'Yearly',renewal:'2027-02-01',active:true},{id:'s3',provider:'Paused',amount:900,cycle:'Monthly',renewal:'2026-12-09',active:false}],debts:[{id:'d',name:'Debt',balance:300,dueDate:''}],investments:[{id:'i',amount:700}]}
describe('summarizeMoneySystems',()=>{
 it('combines account balances and transfers without double counting',()=>expect(summarizeMoneySystems(sample,'2026-12-04').accountBalance).toBe(1700))
 it('normalizes recurring commitments to monthly equivalents',()=>expect(summarizeMoneySystems(sample,'2026-12-04').monthlyCommitment).toBeCloseTo(120*52/12+100))
 it('excludes paused subscriptions and lists renewals in the next 30 days',()=>{const result=summarizeMoneySystems(sample,'2026-12-04');expect(result.activeSubscriptionCount).toBe(2);expect(result.upcomingRenewals.map(x=>x.id)).toEqual(['s1'])})
 it('calculates tracked net position using recorded investment cost and debts',()=>expect(summarizeMoneySystems(sample,'2026-12-04').netPosition).toBe(2100))
 it('does not mutate source records',()=>{const before=JSON.stringify(sample);summarizeMoneySystems(sample,'2026-12-04');expect(JSON.stringify(sample)).toBe(before)})
})
