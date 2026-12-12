// Local-only state: không đại diện cho kết quả chấm tự động.
export const STORAGE_KEY='mastering-dsa:progress:v1';
export const EMPTY_PROGRESS=()=>({version:1,completedTopicIds:[],attemptedProblemIds:[],manuallySolvedProblemIds:[],bookmarks:[],activity:[],updatedAt:null});
const allowed=['completedTopicIds','attemptedProblemIds','manuallySolvedProblemIds','bookmarks'];
export function sanitizeProgress(data){
  const clean=EMPTY_PROGRESS();if(!data||typeof data!=='object')return clean;
  for(const key of allowed)clean[key]=Array.isArray(data[key])?[...new Set(data[key].filter(x=>typeof x==='string'))].slice(0,1000):[];
  clean.activity=Array.isArray(data.activity)?data.activity.filter(x=>x&&typeof x.label==='string'&&typeof x.time==='string').slice(0,40):[];
  clean.updatedAt=typeof data.updatedAt==='string'?data.updatedAt:null;return clean;
}
export function loadProgress(storage=null){
  try{const store=storage??globalThis.localStorage;return sanitizeProgress(JSON.parse(store.getItem(STORAGE_KEY)))}catch{return EMPTY_PROGRESS()}
}
export function saveProgress(p,storage=null){
  const clean=sanitizeProgress(p);clean.updatedAt=new Date().toISOString();(storage??globalThis.localStorage).setItem(STORAGE_KEY,JSON.stringify(clean));return clean;
}
export function toggleIn(p,key,id){
  if(!allowed.includes(key))throw new Error('Trường tiến độ không hợp lệ');
  const clean=sanitizeProgress(p),has=clean[key].includes(id);
  clean[key]=has?clean[key].filter(v=>v!==id):[...clean[key],id];return clean;
}
export function setIn(p,key,id,on=true){
  const clean=sanitizeProgress(p);if(!allowed.includes(key))throw new Error('Trường tiến độ không hợp lệ');
  clean[key]=on?[...new Set([...clean[key],id])]:clean[key].filter(x=>x!==id);return clean;
}
export function record(p,label){const clean=sanitizeProgress(p);clean.activity=[{label,time:new Date().toISOString()},...clean.activity].slice(0,40);return clean;}
export function percentage(done,total){return total<=0?0:Math.round(done/total*100)}
