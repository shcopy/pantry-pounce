// Original character designs and server-side movement/skill profiles.
const c=(name,role,fur,light,accent,speed,dash,jump,style,skill)=>({name,role,fur,light,accent,speed,dash,jump,style,skill});
export const CHARACTERS={
 almond:c('杏仁','mouse','#b68fbc','#f8d7db','#57ad98',5.6,3,2.9,'cap','靈活衝刺'),
 sesame:c('芝麻','mouse','#64727b','#f1e2d2','#efb552',5.3,2.5,2.75,'scarf','快速回能'),
 chestnut:c('栗子','mouse','#b77949','#f9ddba','#789bb2',5.1,3.2,3.35,'backpack','高空彈跳'),
 sprout:c('豆芽','mouse','#9ba97c','#f2e7cb','#e9b35f',5.7,3.4,2.85,'leaf','輕盈快步'),
 pebble:c('石米','mouse','#a7a3aa','#f5e1ca','#6b8bc2',5.0,2.3,2.8,'goggles','短時冷卻'),
 maple:c('楓糖','mouse','#d69d75','#ffdfb7','#bb526b',5.4,3.1,3.1,'bow','雙能平衡'),
 yuzu:c('柚子','cat','#e9a26c','#ffe5b2','#70bbaa',5.0,2.8,3.05,'collar','敏捷突進'),
 mocha:c('摩卡','cat','#6d514d','#e8c5a3','#e8aa4b',4.8,2.4,2.9,'scarf','追擊回能'),
 mist:c('霧藍','cat','#7794ad','#ecf1f5','#c68bc1',5.1,3.2,3.3,'bow','高處狩獵'),
 pepper:c('小椒','cat','#c56b58','#ffe1c0','#7ca352',5.3,3.5,2.85,'cap','高速追捕'),
 marble:c('墨丸','cat','#3b404c','#e9e0d7','#edbd5f',4.9,2.6,3.3,'goggles','跳躍追擊'),
 biscuit:c('餅乾','neutral','#bb8b60','#f8e4c8','#698ec0',4.9,2.7,2.7,'dog','零食護衛'),
 cloud:c('棉花','neutral','#e5d7c5','#fff2df','#d17880',5.3,3.0,3.1,'dog','靈活尋食'),
 pudding:c('布丁','neutral','#d2ab77','#fff1da','#6da6c8',4.8,2.6,3.1,'dog','震地追擊'),
 sunny:{...c('小日','neutral','#f4ca54','#fff0b8','#e88b49',5.5,3.3,3.4,'duck','寶箱嚮導'),npc:true}
};
export const ROLE_LABEL={mouse:'起司鼠',cat:'追捕貓',neutral:'護衛犬'};
export const ROLE_ICON={mouse:'🐭',cat:'🐱',neutral:'🐶'};
const defaults={mouse:'almond',cat:'yuzu',neutral:'biscuit'};
export function characterId(id,role='mouse'){return typeof id==='string'&&Object.hasOwn(CHARACTERS,id)?id:typeof role==='string'&&Object.hasOwn(defaults,role)?defaults[role]:'almond';}
export const characterFor=(id,role)=>CHARACTERS[characterId(id,role)];

export const PLAYABLE_CHARACTERS=Object.fromEntries(Object.entries(CHARACTERS).filter(([,c])=>!c.npc));
export const playableCharacterId=(id,role)=>typeof id==='string'&&Object.hasOwn(PLAYABLE_CHARACTERS,id)?id:characterId(undefined,role);
