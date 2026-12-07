// Procedural Floor Map Generator, Shop & Reward Generators

import { RELICS, SPECIAL_CARDS_POOL, CURSED_CARDS_POOL, OPERATOR_INFO, FLOOR_ENCOUNTER_POOLS } from './gameData.js';

export const NODE_META = {
  combat: { icon: '⚔️', label: '일반 전투' },
  elite: { icon: '💀', label: '정예 정리' },
  event: { icon: '❓', label: '수학 난제' },
  shop: { icon: '🛒', label: '데카르트 상점' },
  rest: { icon: '🔥', label: '증명의 제단' },
  boss: { icon: '👑', label: '층 보스' }
};

export function generateFloorMap(floor, rng) {
  // 7 columns (0..6). Col 0: 1 start combat; Col 1..5: 2 or 3 nodes; Col 6: 1 boss.
  const colCounts = [1, 3, 3, 2, 3, 2, 1];
  const columns = [];

  for (let c = 0; c < colCounts.length; c++) {
    const count = colCounts[c];
    const nodes = [];
    for (let r = 0; r < count; r++) {
      let type = 'combat';
      if (c === 0) {
        type = 'combat';
      } else if (c === 6) {
        type = 'boss';
      } else if (c === 5) {
        // Pre-boss column: always have rest and shop/combat mix
        type = r === 0 ? 'rest' : 'shop';
      } else {
        type = pickNodeType(c, r, rng);
      }

      nodes.push({
        id: `f${floor}-c${c}-r${r}`,
        col: c,
        row: r,
        type,
        next: [],
        visited: false
      });
    }
    columns.push(nodes);
  }

  // Connect forward edges ensuring every node has >=1 outgoing and >=1 incoming (except col 0 / col 6)
  for (let c = 0; c < columns.length - 1; c++) {
    const curr = columns[c];
    const next = columns[c + 1];
    const incomingCount = new Array(next.length).fill(0);

    for (let i = 0; i < curr.length; i++) {
      // Map i proportionally onto next indices
      const targetIdx = Math.min(
        next.length - 1,
        Math.round((i / Math.max(1, curr.length - 1)) * Math.max(0, next.length - 1))
      );
      curr[i].next.push(next[targetIdx].id);
      incomingCount[targetIdx]++;

      // Optional extra diagonal branch for variety
      if (next.length > 1 && rng() < 0.45) {
        const alt = targetIdx === 0 ? 1 : targetIdx === next.length - 1 ? next.length - 2 : targetIdx + (rng() < 0.5 ? -1 : 1);
        if (alt >= 0 && alt < next.length && !curr[i].next.includes(next[alt].id)) {
          curr[i].next.push(next[alt].id);
          incomingCount[alt]++;
        }
      }
    }

    // Ensure every node in next has at least 1 incoming edge
    for (let j = 0; j < next.length; j++) {
      if (incomingCount[j] === 0) {
        const srcIdx = Math.min(curr.length - 1, j);
        curr[srcIdx].next.push(next[j].id);
      }
    }
  }

  return {
    floor,
    columns,
    currentNodeId: null,
    availableNodeIds: [columns[0][0].id]
  };
}

function pickNodeType(col, row, rng) {
  const roll = rng();
  if (col === 2) {
    if (roll < 0.38) return 'event';
    if (roll < 0.62) return 'shop';
    return 'combat';
  }
  if (col === 3) {
    if (roll < 0.45) return 'elite';
    if (roll < 0.72) return 'rest';
    return 'event';
  }
  if (col === 4) {
    if (roll < 0.35) return 'elite';
    if (roll < 0.65) return 'combat';
    return 'event';
  }
  // Col 1
  if (roll < 0.58) return 'combat';
  if (roll < 0.82) return 'event';
  return 'rest';
}

export function pickEncounterIds(floor, nodeType, rng) {
  const pool = FLOOR_ENCOUNTER_POOLS[floor] || FLOOR_ENCOUNTER_POOLS[1];
  if (nodeType === 'boss') {
    const gimmick=pool.boss.filter(ids=>!['iron_axiom','vector_titan','infinity_beast'].includes(ids[0]));
    const power=pool.boss.filter(ids=>['iron_axiom','vector_titan','infinity_beast'].includes(ids[0]));
    const choices=rng()<.75?gimmick:power;
    return [...(choices.length?choices:pool.boss)[Math.floor(rng()*(choices.length||pool.boss.length))]];
  }
  if (nodeType === 'elite') {
    const idx = Math.floor(rng() * pool.elite.length);
    return [...pool.elite[idx]];
  }
  const idx = Math.floor(rng() * pool.normal.length);
  return [...pool.normal[idx]];
}

export function pickUnownedRelic(ownedRelicIds, rng) {
  const candidates = Object.values(RELICS).filter(
    (r) => r.rarity !== 'starter' && !ownedRelicIds.includes(r.id)
  );
  if (candidates.length === 0) return null;
  return candidates[Math.floor(rng() * candidates.length)];
}

export function generateCardRewards(rng,count=3,firstReward=false){
 const groups={normal:SPECIAL_CARDS_POOL.filter(c=>!c.effect&&!c.aoe&&!c.flex),special:SPECIAL_CARDS_POOL.filter(c=>(c.effect||c.flex)&&!c.aoe),aoe:SPECIAL_CARDS_POOL.filter(c=>c.aoe),curse:[...CURSED_CARDS_POOL]};
 const picked=[];function take(kind){const pool=groups[kind];if(!pool.length)return false;picked.push({...pool.splice(Math.floor(rng()*pool.length),1)[0]});return true;}
 // No guaranteed AOE. At most one AOE candidate per reward, including cursed AOE.
 for(let i=picked.length;i<count;i++){const roll=rng(),hasAoe=picked.some(c=>c.aoe),hasCurse=picked.some(c=>c.curse);let kind=roll<.08&&!hasCurse?'curse':roll<.15&&!hasAoe?'aoe':roll<.72?'special':'normal';
  if(kind==='curse'&&hasAoe)groups.curse=groups.curse.filter(c=>!c.aoe);
  if(!take(kind)&&!take('special')&&!take('normal'))break;
 }
 if(picked.length&&!picked.some(c=>c.effect||c.aoe||c.flex||c.curse)&&groups.special.length){picked.pop();take('special');}
 return picked;
}

export function generateShopInventory(runState, rng) {
  const cards = generateCardRewards(rng, 3).map((c) => ({
    kind: 'card',
    item: c,
    price: 35 + Math.floor(rng() * 18),
    sold: false
  }));

  const relic = pickUnownedRelic(runState.relics, rng);
  const relicSlot = relic
    ? {
        kind: 'relic',
        item: relic,
        price: 85 + Math.floor(rng() * 30),
        sold: false
      }
    : null;

  // Pick an operator unlock or charge upgrade
  const opCandidates = ['*', '/', '%', '^', 'sqrt', '!'];
  const unownedOps = opCandidates.filter((op) => !(op in runState.operators));
  const targetOp =
    unownedOps.length > 0
      ? unownedOps[Math.floor(rng() * unownedOps.length)]
      : opCandidates[Math.floor(rng() * 4)];

  const isUnlock = !(targetOp in runState.operators);
  const opSlot = {
    kind: 'operator',
    op: targetOp,
    isUnlock,
    info: OPERATOR_INFO[targetOp],
    price: isUnlock ? 55 : 48,
    sold: false
  };

  return {
    cards,
    relicSlot,
    opSlot,
    healPrice: 30,
    healUsed: false,
    removePrice: 40,
    removeUsed: false
  };
}
