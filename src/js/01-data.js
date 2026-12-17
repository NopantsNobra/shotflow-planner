/* ================= 数据层 ================= */
/* ===== 版本与反馈：APP_VERSION 由构建注入（scripts/assemble.mjs 在 src → 产物阶段把下方的
   版本占位字面量替换为 package.json 的版本号）；MODULE_VERSIONS 记录各 src/ 模块「最后实质变更」
   的应用版本（自 v10.5.0 源码模块化起记录，发版时按 CONTRIBUTING.md 检查单同步）；FB_KEY_A/B
   为反馈表单服务 access key 的混淆配置（双层编码，运行时由 06-settings.js 还原，
   源码/配置/产物/日志均无明文）。
   注意：注释中不要复现带引号的占位字面量本身，
   否则构建注入会命中注释而非代码（replace 只替换首个出现）===== */
const APP_VERSION='__APP_VERSION__';
const PROPOSAL_SCRIPT_HASH='__PROPOSAL_SCRIPT_HASH__';
const MODULE_VERSIONS={shell:'v11.1.6',styles:'v11.1.6',data:'v11.0.0',core:'v12.0.0',app:'v12.0.0',output:'v11.1.7',boot:'v11.1.6',settings:'v12.0.0',swCache:'shotflow-v12-0-0-cover',dbSchema:4,since:'v10.5.0'};
const DEFAULT_AGENT_PROMPT='__DEFAULT_AGENT_PROMPT__';
const LS_AGENT_PROMPT='studio_sf_exchange_prompt_v1';
const FB_KEY_A = 'uJrHd8a=U+X9Uh3EUtyyUhdF';
const FB_KEY_B = 'yRhU1RHdTUVl1XwU9dVu=mJD';
const LS_PROJ='studio_sf_projects', LS_SEED='studio_sf_seeded', LS_DEMO_V9='studio_sf_demo_v9';
const FAV_KINDS=['mood','shots','schedule','scenes','items','budget','notes','todos'];
const FAV_META={mood:'情绪板',shots:'分镜',schedule:'日程',scenes:'清单',items:'清单',budget:'预算',notes:'协作',todos:'协作'};
const FAV_ICON={mood:'▣',shots:'▤',schedule:'◷',scenes:'◎',items:'◈',budget:'¥',notes:'✉',todos:'✓'};
const FAV_TAB={mood:'mood',shots:'shots',schedule:'schedule',scenes:'stuff',items:'stuff',budget:'budget',notes:'notes',todos:'notes'};
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const jstr=s=>esc(JSON.stringify(String(s==null?'':s)));   // 安全注入内联事件参数
/* P2 安全加固：颜色值白名单校验。仅允许 hex / rgb() / hsl() 字面量，其余回退默认色。
   esc() 只做 HTML 属性转义，无法阻挡 CSS 上下文注入（如 `red;position:fixed`），故需此函数。
   纯函数、无外部依赖，可被逻辑测试直接抽取。 */
function safeColor(v){
  const s=String(v==null?'':v).trim();
  if(/^#[0-9a-fA-F]{3}$/.test(s)||/^#[0-9a-fA-F]{6}$/.test(s)) return s;
  const c255='(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)';       // 0-255
  const c360='(?:360|3[0-5]\\d|2\\d\\d|1?\\d?\\d)';   // 0-360（色相，含 360 边界）
  const c100='(?:100|\\d?\\d)';                        // 0-100（百分比）
  const alpha='(?:0|1|0?\\.\\d+)';                     // 0-1
  const rgb='rgb\\(\\s*'+c255+'\\s*,\\s*'+c255+'\\s*,\\s*'+c255+'\\s*\\)';
  const rgba='rgba\\(\\s*'+c255+'\\s*,\\s*'+c255+'\\s*,\\s*'+c255+'\\s*,\\s*'+alpha+'\\s*\\)';
  const hsl='hsl\\(\\s*'+c360+'\\s*,\\s*'+c100+'%\\s*,\\s*'+c100+'%\\s*\\)';
  if(new RegExp('^'+rgb+'$').test(s)) return s;
  if(new RegExp('^'+rgba+'$').test(s)) return s;
  if(new RegExp('^'+hsl+'$').test(s)) return s;
  return '#c8a97e';
}

const MATERIAL_SOURCES=[
  {name:'shisei · 人像姿势参考',url:'https://github.com/wquguru/shisei',
    lic:'图片 CC0 1.0 · 代码 Apache-2.0',
    note:'280 姿势 × 5 视角，四语说明；线稿整包约 36.5MB。可下载后从「上传图片」导入本项目。'},
  {name:'RuiC-PoseAtlas · AI 人台线稿',url:'https://github.com/HRuiCcc/RuiC-PoseAtlas',
    lic:'代码 MIT · 图片版权归原作者',
    note:'288 组 / 1439 张，仓库约 798MB。仅作外链浏览参考。'},
  {name:'alt-cinematography-reference · 分类维度参考',url:'https://github.com/patipanpealt/alt-cinematography-reference',
    lic:'无许可证 · 仅借鉴分类维度',
    note:'6 部分 53 项摄影语法（景别 / 机位 / 运动 / 光线 / 构图），含 25 张 WebP 照片。仅借鉴分类维度做标签词表，不复制仓库内容。'}
];
const TAG_SUGGESTIONS=[
  '站姿','坐姿','行走','回眸','侧身','倚靠','手部动作','跳跃','蹲姿',
  '远景','全景','中景','近景','特写','大特写',
  '平视','俯拍','仰拍','过肩','低机位','鸟瞰',
  '顺光','侧光','侧逆光','逆光','顶光','窗光','黄金时刻','剪影',
  '居中','三分法','引导线','框架构图','留白','对称',
  '胶片感','暖调','冷调','松弛感','生活流','氛围感'
];
/* v10：分镜「机位」「光线」固定选项（不进 tagVocab，避免污染素材标签词表） */
const POSITION_OPTS=['平视','俯拍','仰拍','过肩','低机位','鸟瞰','侧背','正面'];
const LIGHT_OPTS=['顺光','侧光','侧逆光','逆光','顶光','窗光','黄金时刻','剪影','蓝调'];

/* ===== 提案出版系统：画廊扉页封面 + 统一文档排版 ===== */
const PUBLIC_STYLE = `
:root{--paper:#F5F2EC;--pub-ink:#2B2A27;--pub-mute:#9C9389;--pub-line:rgba(138,128,118,.5);--pub-serif:"Noto Serif SC","Songti SC","STSong",Georgia,serif;--pub-sans:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;}
 .cv-fit{position:relative;width:100%;max-width:1080px;aspect-ratio:2/3;margin:0 auto;overflow:hidden}
.cv-sheet{position:absolute;top:0;left:0;width:1080px;height:1620px;transform-origin:0 0;background:#f6f1e7;color:#272b25;font:400 26px/1.25 var(--pub-sans);letter-spacing:normal;text-align:left;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.cv-sheet *{box-sizing:border-box;margin:0;padding:0}
.cv-sheet [data-cv-fit]{overflow:hidden;overflow-wrap:anywhere;white-space:normal;line-height:1.2;min-width:0}
.cv-head,.cv-credit,.cv-title,.cv-art,.cv-theme{position:absolute;left:76px;right:76px}
.cv-head,.cv-credit{display:flex;justify-content:space-between;gap:36px;border-top:2px solid;padding-top:24px}
.cv-head{top:75px;font-size:23px;letter-spacing:4px}.cv-credit{top:1398px}.cv-credit>div{flex:1;min-width:0}
.cv-label{letter-spacing:4px;font-size:20px;margin-bottom:16px;opacity:.8}.cv-value{height:110px}
.cv-title{top:1005px;height:272px;font:500 106px/1.2 var(--pub-serif)}.cv-theme{top:1300px;height:80px}
.cv-art{top:202px;height:740px;overflow:hidden}.doc .cv-art img{display:block;width:100%;height:100%;max-width:none;max-height:none;object-fit:cover;margin:0;border:0;border-radius:0}.cv-art svg{display:block;width:100%;height:100%}
.cv-sheet[data-style=cinema]{background:#102b36;color:#fffaf0}
[data-style=cinema] .cv-art{inset:0;height:100%}[data-style=cinema] .cv-art:after{content:'';position:absolute;inset:0;background:linear-gradient(#05121e99,transparent 26%,transparent 40%,#081523df 76%,#081523)}
[data-style=cinema] .cv-title{top:965px;height:310px;font-weight:800;font-family:var(--pub-sans)}[data-style=cinema] .cv-theme{top:850px;color:#ffd5a6}
.cv-sheet[data-style=index]{background:#fff;color:#18181b}
[data-style=index] .cv-head{border-top:22px solid #e54727;font-weight:bold}
[data-style=index] .cv-title{top:282px;height:560px;font-family:var(--pub-sans);font-weight:800}
[data-style=index] .cv-theme{top:865px;color:#c8361b;height:108px}
[data-style=index] .cv-credit{top:1030px;display:block;padding:0;border:0}
[data-style=index] .cv-credit>div{border-top:3px solid;display:grid;grid-template-columns:275px 1fr;padding-top:26px;height:168px}
/* Stillmark universal A4 title page: white paper, light linework, editable project data. */
.cv-fit[data-page=a4]{aspect-ratio:210/297}
.cv-sheet[data-style=stillmark],.cv-sheet[data-style=stillmark-plain]{height:1527px;background:#fff;color:#292724;font-family:var(--pub-serif)}
.cv-sheet .cv-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden}
.cv-universal-brand,.cv-universal-heading,.cv-universal-title,.cv-universal-theme,.cv-universal-fields,.cv-universal-footer{position:absolute;left:90px;right:90px}
.cv-universal-brand{top:75px;font-size:31px;letter-spacing:2px}
.cv-universal-brand strong{font:600 33px/1.3 Georgia,serif;letter-spacing:0}
.cv-universal-en{font:400 15px/1.5 Georgia,serif;letter-spacing:5px;margin-top:9px;color:#5e5a55}
.cv-universal-heading{top:276px;font-size:35px;letter-spacing:9px}
.cv-universal-heading:after{content:'';display:block;width:62px;border-top:1.6px solid #625e58;margin-top:42px}
.cv-universal-title{top:455px;height:189px;font:500 90px/1.2 var(--pub-serif);letter-spacing:2px}
.cv-universal-theme{top:682px;height:142px}
.cv-universal-theme .cv-universal-label{margin-bottom:13px}
.cv-universal-theme .cv-universal-val{height:88px;font-size:39px}
.cv-universal-label{font:400 21px/1.4 var(--pub-serif);letter-spacing:2px;color:#514d48}
.cv-universal-fields{top:840px;border-top:1.7px solid #6a655e;padding-top:54px}
.cv-universal-row{display:grid;grid-template-columns:278px minmax(0,1fr);gap:0;align-items:center;height:58px}
.cv-universal-row .cv-universal-val{height:52px;font-size:25px;display:flex;align-items:center}
.cv-universal-row .cv-universal-val[data-cv-fit]{display:block;padding-top:6px}
.cv-universal-blank{display:inline-block;width:62%;border-bottom:1px solid #8e8983;height:29px}
.cv-universal-footer{top:1395px;text-align:right;font:400 16px/1.4 Georgia,serif;letter-spacing:5px;color:#625e58}
.cv-universal-footer:before{content:'';display:block;width:34px;border-top:1px solid #96918a;margin:0 0 17px auto}
@media print{.cv-fit[data-page=a4]{height:246.02mm!important}.cv-sheet[data-style=stillmark],.cv-sheet[data-style=stillmark-plain]{background:white}}
#docModal .modal{padding:0;background:var(--paper);overflow:auto}
#docModal .no-print{margin:14px 18px 0}
.doc{font-family:var(--pub-sans);color:var(--pub-ink);padding:18px 34px 34px}
.doc h1{font-family:var(--pub-serif);font-size:30px;font-weight:500;letter-spacing:4px;text-align:left;margin-bottom:6px}
.doc .doc-sub{text-align:left;font-size:13px;letter-spacing:2px;color:var(--pub-mute);margin-bottom:22px}
.doc h2{font-family:var(--pub-serif);font-size:19px;font-weight:500;letter-spacing:2px;border-bottom:1px solid var(--pub-line);padding-bottom:9px;margin:28px 0 14px}
.doc table{width:100%;border-collapse:collapse;font-size:13px}
.doc td,.doc th{border:1px solid #ded6ca;padding:8px 10px;text-align:left}
.doc .kv{display:grid;grid-template-columns:100px 1fr;gap:9px 16px;font-size:14px}
.doc .kv dt{color:var(--pub-mute)}
.doc img{max-width:120px;border-radius:6px;margin:4px;border:1px solid #ded6ca}
.doc .swatch{display:inline-block;width:38px;height:38px;border-radius:6px;margin:4px;vertical-align:middle;border:1px solid #ded6ca}
.doc .muted{color:var(--pub-mute);font-size:12px}
.doc .ft{text-align:center;color:var(--pub-mute);font-size:11px;letter-spacing:2px;margin-top:28px}
.imgs{display:flex;flex-wrap:wrap;gap:10px}.imgs img{width:150px;height:110px;object-fit:cover;border-radius:8px}.sw{display:inline-block;width:40px;height:40px;border-radius:8px;margin:4px;border:1px solid #ded6ca}
.export-page{max-width:720px;margin:0 auto;background:var(--paper);padding-bottom:32px}
.export-page>.doc{padding:0 34px 32px}
@media(max-width:700px){.doc{padding:14px 18px 26px}.doc h1{font-size:23px}.doc .kv{grid-template-columns:84px 1fr;gap:7px 10px;font-size:13px}.doc table{font-size:12px}.export-page>.doc{padding:0 18px 26px}}
@media print{body{background:#fff}.export-page{max-width:none;padding:0}@page{size:A4;margin:14mm}.cv-fit{width:174mm!important;height:261mm!important;aspect-ratio:auto;break-inside:avoid;break-after:page}.cv-sheet{zoom:.6089;transform:none!important}.doc,.export-page>.doc{padding:0}.doc h2{break-after:avoid}}
`;

function cvNo(p){
  const d=(p&&p.createdAt)?new Date(p.createdAt):new Date();
  const bad=isNaN(d.getTime());
  const y=bad?new Date().getFullYear():d.getFullYear();
  const m=bad?new Date().getMonth()+1:d.getMonth()+1;
  return 'NO. '+y+'-'+String(m).padStart(2,'0');
}
function cvDate(s){
  if(!s) return '待定';
  const m=String(s).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m?m[1]+'.'+m[2].padStart(2,'0')+'.'+m[3].padStart(2,'0'):String(s);
}
function coverData(p){
  const c=(p&&p.concept)||{};
  return {no:cvNo(p),title:(p&&p.name)||'摄影策划案',theme:c.theme||'待定',model:c.model||'待定',date:cvDate(p&&p.shootDate),
    client:(p&&p.client)||'个人委托 · PERSONAL',studio:(p&&p.studio)||'瞬刻摄影工作室 · STUDIO',est:'EST. '+new Date().getFullYear()};
}
function fitCovers(){
  document.querySelectorAll('.cv-fit').forEach(fit=>{
    const sheet=fit.querySelector('.cv-sheet'); if(!sheet) return;
    const parent=fit.parentElement;
    const avail=fit.clientWidth||(parent?parent.clientWidth:0)||1080;
    const s=Math.min(avail/1080,1);
    sheet.style.transform='scale('+s+')';
    fit.style.height=Math.round((fit.dataset.page==='a4'?1527:1620)*s)+'px';
    fit.querySelectorAll('[data-cv-fit]').forEach(el=>{
      const base=parseInt(el.getAttribute('data-cv-fit'),10)||24;
      let fs=base; el.style.fontSize=fs+'px';
      while(fs>14&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)){fs-=2;el.style.fontSize=fs+'px';}
    });
  });
}
function coverHtml(p,day=''){
  const d=coverData(p),style=['folio','index','cinema','stillmark-plain'].includes(view.coverStyle)?view.coverStyle:'stillmark';
  const dates=Array.isArray(p.shootDates)?[...new Set(p.shootDates.filter(Boolean))].sort():[];
  d.date=day?cvDate(day):dates.length>1?cvDate(dates[0])+' – '+cvDate(dates[dates.length-1])+'（'+dates.length+'天）':cvDate(dates[0]||p.shootDate);
  if(style==='stillmark'||style==='stillmark-plain'){
    const lines=style==='stillmark'?'<svg class="cv-lines" viewBox="0 0 1080 1527" fill="none" aria-hidden="true"><g stroke="#aaa49b" stroke-width="1.25" opacity=".55">'
      +Array.from({length:11},(_,i)=>'<path d="M'+(390+i*24)+' -30 C'+(705+i*9)+' '+(100-i*4)+' '+(680+i*6)+' '+(350-i*10)+' '+(885+i*9)+' '+(270-i*8)+' S1100 '+(250+i*12)+' 1120 '+(380+i*9)+'"/>').join('')
      +Array.from({length:10},(_,i)=>'<path d="M-25 '+(1182+i*25)+' C'+(110+i*10)+' '+(1475-i*13)+' '+(310+i*18)+' '+(1330+i*10)+' '+(710+i*23)+' 1555"/>').join('')
      +'</g></svg>':'';
    const blank='<span class="cv-universal-blank"></span>';
    const field=(label,value)=>'<div class="cv-universal-row"><div class="cv-universal-label">'+label+'</div><div class="cv-universal-val" data-cv-fit="25">'+(value?esc(value):blank)+'</div></div>';
    return '<div class="cv-fit" data-page="a4" data-cover-day="'+esc(day)+'"><div class="cv-sheet" data-style="'+style+'">'+lines
      +'<div class="cv-universal-brand"><strong>Stillmark</strong> │ 摄影工作台<div class="cv-universal-en">PHOTOGRAPHY WORKBENCH</div></div>'
      +'<div class="cv-universal-heading">摄影策划案<div class="cv-universal-en">PHOTOGRAPHY PLANNING PROPOSAL</div></div>'
      +'<div class="cv-title cv-universal-title" data-cv-fit="90">'+esc(p.name||'《项目策划名称》')+'</div>'
      +'<div class="cv-universal-theme"><div class="cv-universal-label">拍摄主题 / THEME</div><div class="cv-universal-val" data-cv-fit="39">'+esc(p.concept?.theme||'《主题或核心概念》')+'</div></div>'
      +'<div class="cv-universal-fields">'+field('拍摄日期 / DATE',d.date==='待定'?'':d.date)+field('出镜人员 / TALENT',p.concept?.model)+field('委托方 / CLIENT',p.client)+field('执行团队 / TEAM',p.studio||'Stillmark 摄影工作台')+field('项目编号 / NO.',d.no)+'</div>'
      +'<div class="cv-universal-footer">PHOTOGRAPHY PLAN</div></div></div>';
  }
  const cinema=style==='cinema';
  const photo=p.mood.find(m=>m.type==='image'&&m.content===view.coverImage);
  const image=photo&&imgCache[photo.content];
  const art=style==='index'?'':validBackupImage(image)?`<div class="cv-art"><img alt="" src="${esc(image)}"></div>`:`<div class="cv-art" aria-hidden="true"><svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
    <rect width="1000" height="1000" fill="${cinema?'#355562':'#e2d9c5'}"/>
    <circle cx="${cinema?565:686}" cy="380" r="${cinema?184:119}" fill="${cinema?'#ffd2a0':'#bc613e'}"/>
    <path d="M0 660 Q280 340 578 518 T1000 365 V1000 H0Z" fill="${cinema?'#284650':'#97a49b'}"/>
    <path d="M0 415 Q270 726 552 624 T1000 502 V1000 H0Z" fill="${cinema?'#19333f':'#4e6b68'}"/>
    <path d="M0 704 Q415 550 1000 810 V1000 H0Z" fill="${cinema?'#102735':'#304742'}"/></svg></div>`;
  const field=(label,value)=>`<div><div class="cv-label">${label}</div><div class="cv-value" data-cv-fit="34">${esc(value)}</div></div>`;
  return `<div class="cv-fit" data-cover-day="${esc(day)}"><div class="cv-sheet" data-style="${style}">${art}
    <div class="cv-head"><div>PHOTOGRAPHY PROPOSAL</div><div>${esc(d.no)}</div></div>
    <div class="cv-title" data-cv-fit="${style==='index'?155:cinema?123:106}">${esc(d.title)}</div>
    <div class="cv-theme" data-cv-fit="32">${d.theme==='待定'||d.theme===d.title?'':esc(d.theme)}</div>
    <div class="cv-credit">${field('委托 / CLIENT',d.client)}${field('日期 / DATE',d.date)}${field('制作 / STUDIO',d.studio)}</div>
    </div></div>`;
}

const STATUSES=['灵感期','策划中','待拍摄','后期中','已交付','已归档'];
const STATUS_TAG=['gray','blue','red','purple','green','ink'];
/* 全量城市坐标（省会 + 直辖市 + 港澳 + 主要二线），按大区分组，供下拉选择；
   算法（sunTimes）本身支持任意经纬度，这里只是常用预设 */
const CITY_GROUPS=[
  ['华北',[['北京',39.90,116.40],['天津',39.13,117.20],['石家庄',38.04,114.51],['太原',37.87,112.55],['呼和浩特',40.84,111.75]]],
  ['东北',[['沈阳',41.80,123.43],['大连',38.91,121.61],['长春',43.88,125.32],['哈尔滨',45.80,126.53]]],
  ['华东',[['上海',31.23,121.47],['南京',32.06,118.78],['苏州',31.30,120.58],['无锡',31.49,120.31],['常州',31.78,119.95],['南通',31.98,120.89],['杭州',30.27,120.16],['宁波',29.87,121.54],['温州',28.00,120.67],['嘉兴',30.75,120.76],['绍兴',30.03,120.58],['合肥',31.82,117.23],['福州',26.07,119.30],['厦门',24.48,118.09],['泉州',24.87,118.68],['南昌',28.68,115.86],['济南',36.65,117.12],['青岛',36.07,120.38],['烟台',37.46,121.39],['威海',37.51,122.12]]],
  ['华中',[['郑州',34.75,113.63],['洛阳',34.62,112.45],['武汉',30.59,114.30],['长沙',28.23,112.94]]],
  ['华南',[['广州',23.13,113.26],['深圳',22.54,114.06],['珠海',22.27,113.58],['佛山',23.02,113.12],['东莞',23.02,113.75],['中山',22.52,113.39],['惠州',23.11,114.42],['南宁',22.82,108.32],['海口',20.04,110.35],['三亚',18.25,109.51],['香港',22.32,114.17],['澳门',22.20,113.55]]],
  ['西南',[['重庆',29.56,106.55],['成都',30.57,104.07],['贵阳',26.65,106.63],['昆明',24.88,102.83],['拉萨',29.65,91.14]]],
  ['西北',[['西安',34.34,108.94],['兰州',36.06,103.83],['西宁',36.62,101.78],['银川',38.47,106.27],['乌鲁木齐',43.83,87.62]]]
];
const CITY_ALL=[].concat.apply([],CITY_GROUPS.map(g=>g[1]));
/* 当前经纬度匹配到的城市（±0.15° 容差，兼容手输小数位差异）；无匹配 → null（视为自定义地点） */
function cityMatch(p,all){
  all=all||CITY_ALL;
  const la=parseFloat(p&&p.lat), ln=parseFloat(p&&p.lng);
  if(isNaN(la)||isNaN(ln)) return null;
  for(let i=0;i<all.length;i++){ if(Math.abs(all[i][1]-la)<=0.15&&Math.abs(all[i][2]-ln)<=0.15) return all[i]; }
  return null;
}
/* 城市下拉选择：城市 → 写入坐标；自定义地点 → 引导手输经纬度（不改动现有值） */
function pickCity(v){
  const p=cur();
  if(p&&p.demo){ toast('示例项目只读，请点「复制为我的项目」后再修改'); return; }   // 提前拦截，避免成功提示覆盖只读提示
  if(v==='__custom'){
    const detail=document.querySelector('.region-detail');if(detail)detail.open=true;toast('请输入拍摄地坐标');
    const el=document.getElementById('p_lat'); if(el&&!el.disabled) el.focus();
    return;
  }
  const c=CITY_ALL.find(x=>x[0]===v); if(!c) return;
  setLL(String(c[1]),String(c[2]));
  toast('已切换为 '+c[0]+'，日照按当地坐标计算');
}

/* IndexedDB：图片 + 项目主存储 + 姿势图库（indexedDB.open('stillmark-studio-v1',4)，即数据结构版本 4；
   项目主存储自该 schema 起存于 IndexedDB，不再写 localStorage）。
   A2 降级守卫：db 未就绪时（隐私模式 / 存储被禁 / open 失败）每个方法安全空转——
   读类返回 null/[]、写类静默 resolve，绝不向调用方抛同步异常；可用性判断统一走 idb.ready()。 */
function shiseiMetadata(key,rec){
  return {key,pid:rec.pid,cat:rec.cat,view:rec.view,zh:rec.zh,en:rec.en,ja:rec.ja,url:rec.url,syncedAt:rec.syncedAt,bytes:String(rec.data||'').length};
}
let shiseiSnapshotCache=null,shiseiSnapshotAt=0;
function invalidateShiseiSnapshot(){shiseiSnapshotCache=null;shiseiSnapshotAt=0;}
const idb={db:null,
  ready(){return !!idb.db;},
  open(){return new Promise((res,rej)=>{const r=indexedDB.open('stillmark-studio-v1',4);
    r.onupgradeneeded=e=>{const db=e.target.result;
      if(!db.objectStoreNames.contains('images')) db.createObjectStore('images');
      if(!db.objectStoreNames.contains('projects')) db.createObjectStore('projects');
      if(!db.objectStoreNames.contains('shisei_meta')) db.createObjectStore('shisei_meta');
      if(!db.objectStoreNames.contains('shisei_images')) db.createObjectStore('shisei_images');
      if(!db.objectStoreNames.contains('shisei_index')){
        const idx=db.createObjectStore('shisei_index'),imgs=e.target.transaction.objectStore('shisei_images');
        const cursor=imgs.openCursor();
        cursor.onsuccess=()=>{
          const row=cursor.result;if(!row)return;
          const rec=row.value||{};
          if(typeof rec.data==='string'&&rec.data){idx.put(shiseiMetadata(row.key,rec),row.key);row.update(rec.data);}
          else row.delete();
          row.continue();
        };
      }
    };
    r.onblocked=()=>{toast('数据库升级等待旧页面关闭，请关闭其他 Stillmark 标签页后重试',8000);};
    r.onsuccess=e=>{
      idb.db=e.target.result;
      idb.db.onversionchange=()=>{idb.db.close();idb.db=null;markPersistConflict();toast('数据版本已更新，请先备份未保存的修改，再刷新页面',8000);};
      res();
    };r.onerror=()=>rej(r.error||new Error('IDB_OPEN'));});},
  async reopenProjects(){
    // Reopen a stale connection, never replace the original comparison baseline.
    if(idb.db){idb.db.close();idb.db=null;}
    await idb.open();
  },
  put(k,v){if(!idb.db) return Promise.resolve();return new Promise((res,rej)=>{const t=idb.db.transaction('images','readwrite');t.objectStore('images').put(v,k);t.oncomplete=res;t.onerror=rej;});},
  get(k){if(!idb.db) return Promise.resolve(null);return new Promise((res,rej)=>{const r=idb.db.transaction('images').objectStore('images').get(k);r.onsuccess=()=>res(r.result);r.onerror=rej;});},
  del(k){if(!idb.db) return Promise.resolve();return new Promise((res,rej)=>{const t=idb.db.transaction('images','readwrite');t.objectStore('images').delete(k);t.oncomplete=res;t.onerror=rej;});},
  keys(){if(!idb.db) return Promise.resolve([]);return new Promise((res,rej)=>{const r=idb.db.transaction('images').objectStore('images').getAllKeys();r.onsuccess=()=>res(r.result);r.onerror=rej;});},
  getProjects(){if(!idb.db) return Promise.resolve(null);return new Promise((res,rej)=>{const r=idb.db.transaction('projects').objectStore('projects').get('all');r.onsuccess=()=>res(r.result);r.onerror=rej;});},
  /* 读比较与写入必须在同一个 readwrite 事务中：跨标签页串行，不能先在独立事务中检查。 */
  putProjects(a,expected){return idb.compareProjects(a,expected,false);},
  clearProjects(expected){return idb.compareProjects(null,expected,true);},
  mergeProjects(a,expected){
    if(!idb.db)return Promise.reject(new Error('IDB_UNAVAILABLE'));
    return new Promise((res,rej)=>{
      const tx=idb.db.transaction('projects','readwrite'),store=tx.objectStore('projects'),r=store.get('all');
      let merged=null, failure=null;
      r.onsuccess=()=>{
        try{
          const disk=r.result==null?null:r.result;
          // 全库清空不能被旧页面的保存复活。
          if(disk===null&&expected!=='null')return;
          merged=mergeProjectChanges(JSON.parse(expected),a,disk);
          if(merged!==null){
            // Keep read, comparison and put inside the same IDB callback.
            const write=store.put(merged,'all');
            write.onerror=()=>{failure=write.error;};
          }
        }catch(err){failure=err;try{tx.abort();}catch{}}
      };
      r.onerror=()=>{failure=r.error;};
      tx.oncomplete=()=>failure?rej(failure):res(merged);
      tx.onabort=()=>rej(failure||tx.error||new Error('IDB_ABORT'));
      tx.onerror=ev=>{failure=failure||ev.target.error||tx.error||new Error('IDB_WRITE');};
    });
  },
  importProjects(a,expected,images){return idb.compareProjects(a,expected,false,images);},
  /* Archive staging uses array keys in the existing images store. Normal image
     keys are strings; no schema upgrade or exposure to old project readers. */
  stageArchiveImage(session,key,value){
    if(!idb.db)return Promise.reject(Error('IDB_UNAVAILABLE'));
    if(typeof session!=='string'||!session||typeof key!=='string'||!key||typeof value!=='string'||!validBackupImage(value))return Promise.reject(Error('INVALID_STAGE_IMAGE'));
    return new Promise((res,rej)=>{
      const tx=idb.db.transaction('images','readwrite'),s=tx.objectStore('images');
      s.add(value,['archive-stage-v1',session,'image',key]);
      s.put(Date.now(),['archive-stage-v1',session,'lease']);
      tx.oncomplete=()=>res();tx.onabort=tx.onerror=()=>rej(tx.error||Error('IDB_STAGE'));
    });
  },
  discardArchiveStage(session){
    if(!idb.db)return Promise.reject(Error('IDB_UNAVAILABLE'));
    return new Promise((res,rej)=>{
      const tx=idb.db.transaction('images','readwrite'),s=tx.objectStore('images');
      const cursor=s.openKeyCursor(IDBKeyRange.bound(['archive-stage-v1',session],['archive-stage-v1',session,[]]));
      cursor.onsuccess=()=>{const row=cursor.result;if(row){s.delete(row.primaryKey);row.continue();}};
      tx.oncomplete=()=>res();tx.onabort=tx.onerror=()=>rej(tx.error||Error('IDB_STAGE_CLEANUP'));
    });
  },
  reapArchiveStages(now=Date.now()){
    if(!idb.db)return Promise.resolve();
    return new Promise((res,rej)=>{
      const tx=idb.db.transaction('images','readwrite'),s=tx.objectStore('images');
      const cursor=s.openKeyCursor(IDBKeyRange.bound(['archive-stage-v1'],['archive-stage-v1',[]])),expired=[];
      cursor.onsuccess=()=>{
        const row=cursor.result;
        if(row){
          const k=row.primaryKey;
          if(k.length===3&&k[2]==='lease'){
            const q=s.get(k);q.onsuccess=()=>{if(typeof q.result==='number'&&now-q.result>24*60*60*1000)expired.push(k[1]);row.continue();};
          }else row.continue();
        }else{
          // Scan only stale sessions in the same transaction; other tabs cannot
          // refresh a lease concurrently with its removal.
          for(const session of expired){
            const c=s.openKeyCursor(IDBKeyRange.bound(['archive-stage-v1',session],['archive-stage-v1',session,[]]));
            c.onsuccess=()=>{const item=c.result;if(item){s.delete(item.primaryKey);item.continue();}};
          }
        }
      };
      tx.oncomplete=()=>res();tx.onabort=tx.onerror=()=>rej(tx.error||Error('IDB_STAGE_REAP'));
    });
  },
  publishArchiveStage(a,expected,session,keys){
    if(!idb.db)return Promise.reject(Error('IDB_UNAVAILABLE'));
    if(!Array.isArray(keys)||new Set(keys).size!==keys.length||keys.some(k=>typeof k!=='string'||!k))return Promise.reject(Error('INVALID_STAGE_KEYS'));
    return new Promise((res,rej)=>{
      const tx=idb.db.transaction(['projects','images'],'readwrite'),p=tx.objectStore('projects'),s=tx.objectStore('images');
      let matched=false,failure=null;
      const fail=err=>{failure=err;try{tx.abort();}catch{}};
      const r=p.get('all');
      r.onsuccess=()=>{
        try{
          if(!projectDataEqual(r.result==null?null:r.result,JSON.parse(expected)))return;
          matched=true;
          let i=0;
          const next=()=>{
            if(i===keys.length){p.put(a,'all');s.delete(['archive-stage-v1',session,'lease']);return;}
            const key=keys[i++],temp=['archive-stage-v1',session,'image',key],q=s.get(temp);
            q.onsuccess=()=>{
              try{
                if(typeof q.result!=='string'||!validBackupImage(q.result))throw Error('暂存图片缺失或非法');
                // Only one payload is read and enqueued at a time. add prevents
                // any accidental overwrite of an existing live image key.
                const add=s.add(q.result,key);
                add.onsuccess=()=>{const del=s.delete(temp);del.onsuccess=next;};
              }catch(err){fail(err);}
            };
          };
          next();
        }catch(err){fail(err);}
      };
      tx.oncomplete=()=>res(matched);
      tx.onabort=tx.onerror=()=>rej(failure||tx.error||Error('IDB_STAGE_PUBLISH'));
    });
  },
  compareProjects(a,expected,clear,images){
    if(!idb.db) return Promise.reject(new Error('IDB_UNAVAILABLE'));
    return new Promise((res,rej)=>{
      const t=idb.db.transaction(clear||images?['projects','images']:['projects'],'readwrite');
      const store=t.objectStore('projects'), r=store.get('all');
      let matched=false;
      r.onsuccess=()=>{
        if(!projectDataEqual(r.result==null?null:r.result,JSON.parse(expected))) return;
        matched=true;
        if(clear){ store.delete('all'); t.objectStore('images').clear(); }
        else {
          store.put(a,'all');
          // add 而非 put：新图片键碰撞时整个事务回滚，不覆盖现有图片。
          if(images){ const imgs=t.objectStore('images'); Object.keys(images).forEach(k=>imgs.add(images[k],k)); }
        }
      };
      t.oncomplete=()=>res(matched);
      t.onabort=()=>rej(t.error||new Error('IDB_ABORT'));
      t.onerror=()=>rej(t.error||new Error('IDB_WRITE'));
    });
  },
  /* 姿势图库：meta + 缩略图 */
  getShiseiMeta(k){if(!idb.db) return Promise.resolve(null);return new Promise((res,rej)=>{const r=idb.db.transaction('shisei_meta').objectStore('shisei_meta').get(k);r.onsuccess=()=>res(r.result);r.onerror=rej;});},
  putShiseiMeta(k,v){if(!idb.db) return Promise.resolve();return new Promise((res,rej)=>{const t=idb.db.transaction('shisei_meta','readwrite');t.objectStore('shisei_meta').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error);});},
  putShiseiImg(k,v){
    if(!idb.db)return Promise.reject(new Error('IDB_UNAVAILABLE'));
    if(!v||typeof v.data!=='string'||!v.data)return Promise.reject(new Error('INVALID_GALLERY_IMAGE'));
    return new Promise((res,rej)=>{
      const t=idb.db.transaction(['shisei_images','shisei_index'],'readwrite');
      t.objectStore('shisei_images').put(v.data,k);
      t.objectStore('shisei_index').put(shiseiMetadata(k,v),k);
      t.oncomplete=()=>{invalidateShiseiSnapshot();delete imgCache[k];res();};
      t.onabort=t.onerror=()=>rej(t.error||new Error('IDB_WRITE'));
    });
  },
  getShiseiImg(k){if(!idb.db)return Promise.resolve(null);return new Promise((res,rej)=>{
    const r=idb.db.transaction('shisei_images').objectStore('shisei_images').get(k);
    r.onsuccess=()=>res(typeof r.result==='string'?{data:r.result}:null);r.onerror=rej;
  });},
  delShiseiImg(k){if(!idb.db)return Promise.resolve();return new Promise((res,rej)=>{
    const t=idb.db.transaction(['shisei_images','shisei_index'],'readwrite');
    t.objectStore('shisei_images').delete(k);t.objectStore('shisei_index').delete(k);
    t.oncomplete=()=>{invalidateShiseiSnapshot();delete imgCache[k];res();};t.onabort=t.onerror=()=>rej(t.error);
  });},
  shiseiImgKeys(){if(!idb.db)return Promise.resolve([]);return new Promise((res,rej)=>{const r=idb.db.transaction('shisei_index').objectStore('shisei_index').getAllKeys();r.onsuccess=()=>res(r.result);r.onerror=rej;});},
  shiseiSnapshot(){
    if(!idb.db)return Promise.resolve({rows:[],stats:{count:0,bytes:0,avg:0}});
    if(shiseiSnapshotCache&&Date.now()-shiseiSnapshotAt<30000)return shiseiSnapshotCache;
    shiseiSnapshotAt=Date.now();
    const pending=new Promise((res,rej)=>{
      const rows=[];let bytes=0;
      const r=idb.db.transaction('shisei_index').objectStore('shisei_index').openCursor();
      r.onsuccess=e=>{const cursor=e.target.result;
        if(!cursor){const count=rows.length;res({rows,stats:{count,bytes,avg:count?Math.round(bytes/count):0}});return;}
        const v=cursor.value||{};
        rows.push({key:cursor.key,pid:v.pid,cat:v.cat,view:v.view,zh:v.zh,en:v.en,ja:v.ja,url:v.url});
        bytes+=Number(v.bytes)||0;cursor.continue();
      };r.onerror=rej;
    });
    shiseiSnapshotCache=pending;
    pending.catch(()=>{if(shiseiSnapshotCache===pending)invalidateShiseiSnapshot();});
    return pending;
  },
  async shiseiIndex(){return (await idb.shiseiSnapshot()).rows;},
  async shiseiImgStats(){return (await idb.shiseiSnapshot()).stats;},
  clearShisei(){if(!idb.db) return Promise.resolve();return new Promise((res,rej)=>{const t=idb.db.transaction(['shisei_meta','shisei_images','shisei_index'],'readwrite');t.objectStore('shisei_meta').clear();t.objectStore('shisei_images').clear();t.objectStore('shisei_index').clear();t.oncomplete=()=>{invalidateShiseiSnapshot();res();};t.onerror=()=>rej(t.error);});}
};
const imgCache=Object.create(null);
const poseCacheAccess=new Map(),poseReads=new Map();
const POSE_CACHE_MAX=96,POSE_CACHE_CHARS=8*1024*1024,POSE_CACHE_TTL=5*60*1000;
function projectImageKeys(p){
  return new Set(p?[...(p.mood||[]).filter(x=>x.type==='image').map(x=>x.content),...(p.refs||[]).map(x=>x.key),...(p.shots||[]).flatMap(x=>x.refIds||[])].filter(Boolean):[]);
}
function activeImageKeys(){
  const keys=projectImageKeys(view.mode==='project'?cur():null);
  if(view.mode==='project'&&typeof selRefs!=='undefined')selRefs.forEach(k=>keys.add(k));
  return keys;
}
function trimImageCache(dropInactive=false,now=Date.now()){
  const keep=activeImageKeys(),rows=[],inactive=[];
  let size=0;
  for(const k of Object.keys(imgCache)){
    if(keep.has(k))continue;
    if(k.startsWith('shisei:')){
      const at=poseCacheAccess.get(k)||0;
      if(dropInactive||now-at>POSE_CACHE_TTL){delete imgCache[k];poseCacheAccess.delete(k);continue;}
      rows.push({k,at,n:imgCache[k].length});size+=imgCache[k].length;
    }else if(dropInactive&&idb.ready()&&!storageDegraded&&!persistConflict){
      // Only evict confirmed disk-backed data. Failed imports/temporary data are retained.
      inactive.push({key:k,value:imgCache[k]});
    }
  }
  // Image keys are immutable after creation; one key-only scan replaces N full image reads.
  if(inactive.length)idb.keys().then(keys=>{
    if(!idb.ready()||storageDegraded||persistConflict)return;
    const stored=new Set(keys),active=activeImageKeys();
    for(const {key,value} of inactive)if(stored.has(key)&&imgCache[key]===value&&!active.has(key))delete imgCache[key];
  }).catch(()=>{});
  rows.sort((a,b)=>a.at-b.at);
  let count=rows.length;
  for(const row of rows){
    if(count<=POSE_CACHE_MAX&&size<=POSE_CACHE_CHARS)break;
    delete imgCache[row.k];poseCacheAccess.delete(row.k);count--;size-=row.n;
  }
  for(const k of poseCacheAccess.keys())if(!imgCache[k])poseCacheAccess.delete(k);
}
async function cacheProjectImages(p){
  /* v10.4：上传图不再写 mood，预载必须覆盖参考图库与分镜引用，否则打开项目时分镜缩略图会全空 */
  const ids=[...projectImageKeys(p)].filter(k=>!String(k).startsWith('shisei:'));
  for(let i=0;i<ids.length;i+=8)await Promise.all(ids.slice(i,i+8).map(async id=>{
    if(imgCache[id])return;
    const v=await idb.get(id);if(v)imgCache[id]=v;
  }));
  trimImageCache(false);
}

