// Shared balance rules for formula preview and execution.
export const OP_AP_COST={'*':1,'^':2,'!':2};
export function highCardCost(value){return value>=7?1:0;}
export function formulaCost(tokens,discount=0,aoe=false){
 const numbers=tokens.filter(t=>t.type==='num');
 const ops=tokens.filter(t=>['op','func','postfix'].includes(t.type)).map(t=>t.op);
 const high=numbers.some(t=>highCardCost(t.value)>0)?1:0;
 const opCost=ops.reduce((s,o)=>s+(OP_AP_COST[o]||0),0);
 const usedDiscount=ops.includes('*')?Math.min(Math.max(0,discount),ops.filter(o=>o==='*').length):0;
 const lengthCost=numbers.length>=10?2:numbers.length>=6?1:0;
 return {apCost:high+opCost+lengthCost-usedDiscount+(aoe?1:0),high,opCost,lengthCost,usedDiscount,aoe};
}
export function scaledPower(x){
 if(x<=0)return 0;
 if(x<=20)return x;
 if(x<=50)return 20+0.4*(x-20);
 if(x<=100)return 32+0.1*(x-50);
 return Math.min(60,37+0.02*(x-100));
}

// Bonus is based on the hand BEFORE discarding, and not unused AP.
export function handSavingBonus(count){return Math.min(2,Math.max(0,Math.floor(count/2)));}
