export const LIMITS={deck:20,relics:6,strategies:3};
export function canAdd(list,kind){return list.length<LIMITS[kind];}
export function addOrReplace(list,kind,item,index=null){if(canAdd(list,kind)){list.push(item);return true;}if(!Number.isInteger(index)||index<0||index>=list.length)return false;list.splice(index,1,item);return true;}
