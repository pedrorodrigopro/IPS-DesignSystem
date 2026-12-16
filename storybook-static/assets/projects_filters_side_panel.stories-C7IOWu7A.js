import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as v}from"./index-DhMLlvMY.js";import{S as pe}from"./side_panel-BpkywXw5.js";import{H as ge}from"./header-CoQXVZSU.js";import{I as R}from"./icon-Do_PrHCp.js";import{B as F}from"./button-CZ01thgQ.js";import{S as V}from"./switch-C9ik1qDg.js";import{A as ve}from"./accordion-BNDJDGZY.js";import{C as z}from"./checkbox-Dd9w011Z.js";import{b as G,I as fe,a as he}from"./input-iF3T5nYH.js";import{a as ye,b as we}from"./dropdown-DiggcNZQ.js";import{S as be}from"./saved_filters-DXiFDcdH.js";import{A as xe}from"./actions-8j5FeXd4.js";import{T as ke}from"./tooltip-CfgRuyaf.js";import{N as Z}from"./navbar-CtjUOLH1.js";import{F as U}from"./filters_applied-BCaphSfd.js";import"./_commonjsHelpers-CqkleIqs.js";import"./index-Dd5QUkq_.js";import"./avatar-DzCkQh3P.js";import"./index-2UU9FgV2.js";import"./index-D7lG0nq1.js";const x={engagementTerm:"",rolesOn:!0,roleTerm:"",fields:{}},n=(a,t,s,i="select")=>({id:`${a}.${t}`,label:s,kind:i}),ee=[n("engagement","sold","Sold","yesno"),n("engagement","chargeable","Chargeable","yesno"),n("engagement","template","Template"),n("engagement","state","State"),n("engagement","startsWithin","Starts within","date"),n("engagement","workflowState","Workflow state"),n("engagement","startingSoon","Starting soon","check"),n("engagement","jobCode","Job code"),n("engagement","sourceId","Source ID"),n("engagement","owner","Owner"),n("engagement","participant","Participant"),n("engagement","principalOwner","Principal Owner"),n("engagement","requestedBy","Requested by"),n("engagement","serviceLineGroup","Service Line Group"),n("engagement","rollforwardSource","Rollforward source","yesno"),n("engagement","rollforwardTarget","Rollforward target","yesno")],le=[n("role","template","Template"),n("role","state","State"),n("role","startsWithin","Starts within","date"),n("role","workflowState","Workflow state"),n("role","targetAllocation","Target allocation"),n("role","startingSoon","Starting soon","check"),n("role","jobCode","Job code"),n("role","sourceId","Source ID"),n("role","owner","Owner"),n("role","participant","Participant"),n("role","principalOwner","Principal Owner"),n("role","requestedBy","Requested by"),n("role","serviceLineGroup","Service Line Group"),n("role","assignee","Assignee"),n("role","delta","Delta","yesno")],T=["Charlie Parker","Megan Taylor","Spencer Harmon","Santi Angulo","Alexandra I. Poane"].map(a=>({id:a,label:a})),w=(...a)=>a.map(t=>({id:t,label:t})),Se=[["new","New"],["shortlisting","Shortlisting"],["in-review","In review"],["invited","Invited"],["pending","Pending"],["partially-filled","Partially filled"],["filled","Filled"],["partially-booked","Partially booked"],["booked","Booked"],["partially-confirmed","Partially confirmed"],["confirmed","Confirmed"],["not-filled","Not filled"],["exceptions","Exceptions"],["technical-overlay","Technical overlay"],["accreditations","Accreditations"]].map(([a,t])=>({id:a,label:t})),Te=[["30","Next 30 days"],["60","Next 60 days"],["90","Next 90 days"],["180","Next 180 days"]].map(([a,t])=>({id:a,label:t})),ae={template:w("Standard engagement","Audit engagement","Advisory engagement"),state:w("Open","Draft","Closed"),startsWithin:Te,workflowState:Se,targetAllocation:w("2025","2026","2027","2028","2029"),jobCode:w("JC-100","JC-200","JC-300"),sourceId:w("SRC-1001","SRC-1002","SRC-1003"),owner:T,participant:T,principalOwner:T,requestedBy:T,assignee:T,serviceLineGroup:w("Tax","Audit","Advisory","Consulting","Legal")},je={fontFamily:"var(--font-family)",fontSize:12,fontWeight:400,color:"var(--palette-blue-0)",lineHeight:"150%"},Re=(a,t)=>JSON.stringify($(a))===JSON.stringify($(t)),$=a=>({...a,fields:Object.fromEntries(Object.entries(a.fields).filter(([,t])=>t.length).sort(([t],[s])=>t.localeCompare(s)))});function ne(a,t={}){const s=[];return a.engagementTerm.trim()&&s.push({id:"engagementTerm",field:"Engagement search",value:a.engagementTerm.trim()}),a.rolesOn&&a.roleTerm.trim()&&s.push({id:"roleTerm",field:"Role search",value:a.roleTerm.trim()}),[...ee,...a.rolesOn?le:[]].forEach(i=>{const d=a.fields[i.id]??[];if(!d.length)return;const u=i.id.split(".")[1],p=t[i.id]??ae[u]??[],c=d.map(k=>{var y;return i.kind==="yesno"?k==="yes"?"Yes":"No":i.kind==="check"?"Yes":((y=p.find(I=>I.id===k))==null?void 0:y.label)??k});s.push({id:i.id,field:`${i.id.startsWith("role.")?"Role: ":""}${i.label}`,value:c.join(", ")})}),s}function N({open:a,onClose:t,value:s=x,onApply:i,onLive:d,options:u={},liveFields:p,onUnavailable:c,savedFilters:k,onRemoveSaved:y,onShareSaved:I,onSave:q,width:te,sections:E="all"}){const[o,D]=v.useState(s),[_,re]=v.useState(!1),[ie,A]=v.useState(null),[oe,se]=v.useState(k??Array.from({length:10},(l,r)=>({id:String(r+1),label:`Filter ${r+1}`})));v.useEffect(()=>{a&&(D(s),A(null))},[a]);const f=l=>{D(l),_&&(d==null||d(l))},h=(l,r)=>f({...o,fields:{...o.fields,[l]:r}}),O=l=>!p||p.includes(l),de=!Re(o,s),me=te??Math.min(1120,(typeof window>"u"?1180:window.innerWidth)-60),P=l=>u[l.id]??ae[l.id.split(".")[1]]??[],L=l=>{var m;const r=o.fields[l.id]??[];return r.length===0?"":r.length===1?((m=P(l).find(C=>C.id===r[0]))==null?void 0:m.label)??r[0]:`${r.length} selected`},ue=(l,r)=>{const m=o.fields[l.id]??[];if(l.kind==="yesno"){const g=S=>m.includes(S),B=S=>g(S)?m.filter(ce=>ce!==S):[...m,S];return e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:8},children:[e.jsx("span",{style:je,children:l.label}),e.jsxs("div",{style:{display:"flex",gap:16},children:[e.jsx(z,{label:"Yes",checked:g("yes"),disabled:r,onChange:()=>O(l.id)?h(l.id,B("yes")):c==null?void 0:c(l.id)}),e.jsx(z,{label:"No",checked:g("no"),disabled:r,onChange:()=>O(l.id)?h(l.id,B("no")):c==null?void 0:c(l.id)})]})]},l.id)}if(l.kind==="check")return e.jsx("div",{style:{display:"flex",alignItems:"flex-end",height:"100%",paddingBottom:8},children:e.jsx(z,{label:l.label,checked:m.includes("yes"),disabled:r,onChange:g=>O(l.id)?h(l.id,g?["yes"]:[]):c==null?void 0:c(l.id)})},l.id);const C=ie===l.id,J=()=>{O(l.id)?A(C?null:l.id):c==null||c(l.id)};return e.jsxs("div",{style:{position:"relative",minWidth:0},children:[l.kind==="date"?e.jsx("div",{onClick:g=>{!g.target.closest("button")&&!r&&J()},children:e.jsx(fe,{label:l.label,rightIcon:"calendar",value:L(l),disabled:r,onChange:()=>{},onClear:m.length?()=>h(l.id,[]):void 0})}):e.jsx(he,{label:l.label,value:L(l),disabled:r,onClick:J,onClear:m.length?()=>h(l.id,[]):void 0}),C&&!r&&e.jsxs(e.Fragment,{children:[e.jsx("div",{style:{position:"fixed",inset:0,zIndex:9},onClick:()=>A(null)}),e.jsx("div",{style:{position:"absolute",top:"100%",left:0,right:0,zIndex:10,marginTop:4},children:l.kind==="date"?e.jsx(ye,{items:P(l),selectedId:m[0],onSelect:g=>{h(l.id,[g]),A(null)}}):e.jsx(we,{items:P(l),selectedIds:m,autoFocusSearch:!0,onSelectionChange:g=>h(l.id,g)})})]})]},l.id)},W=(l,r)=>e.jsx("div",{style:{display:"grid",gridTemplateColumns:"repeat(4, minmax(0, 1fr))",gap:16,alignItems:"start"},children:l.map(m=>ue(m,r))});return e.jsx(pe,{open:a,onClose:t,width:me,children:e.jsxs("div",{style:{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"},children:[e.jsxs("div",{style:{padding:"24px 24px 0",display:"flex",alignItems:"center",gap:16,flexShrink:0},children:[e.jsx("div",{style:{flex:"0 0 auto"},children:e.jsx(ge,{size:"content",title:"Filters"})}),e.jsxs(F,{kind:"link",size:"regular",onClick:()=>f({...x}),children:[e.jsx(R,{name:"filter-clean",size:16}),"Clear"]}),e.jsxs("div",{style:{marginLeft:"auto",display:"flex",alignItems:"center",gap:16},children:[e.jsx("div",{style:{whiteSpace:"nowrap",flexShrink:0},children:e.jsx(V,{checked:_,onChange:l=>{re(l),l&&(d==null||d(o))},label:"Auto refresh",showLabel:!0,layout:"horizontal-left"})}),e.jsx(F,{kind:"iconTertiary",size:"regular",title:"Close",onClick:t,children:e.jsx(R,{name:"cross",size:16})})]})]}),e.jsxs("div",{style:{flex:1,overflowY:"auto",padding:"16px 24px",display:"flex",flexDirection:"column",gap:24},children:[E==="all"&&e.jsxs(e.Fragment,{children:[e.jsx("section",{"aria-label":"Engagement filters",children:e.jsx(ve,{title:"Engagements",size:"body",defaultExpanded:!0,children:e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:16,paddingTop:8},children:[e.jsx(G,{value:o.engagementTerm,placeholder:"Search",onChange:l=>f({...o,engagementTerm:l.target.value}),onClear:()=>f({...o,engagementTerm:""})}),W(ee,!1)]})})}),e.jsx("div",{style:{height:1,background:"var(--palette-neutral-0)",flexShrink:0}})]}),e.jsxs("section",{style:{display:"flex",flexDirection:"column",gap:16},"aria-label":"Role filters",children:[E==="all"&&e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8},children:[e.jsx(V,{checked:o.rolesOn,onChange:l=>f({...o,rolesOn:l}),label:"Roles",labelStyle:"selected",showLabel:!0,layout:"horizontal-left"}),e.jsx(ke,{content:"Switch off to leave the role filters out",placement:"up-center",maxWidth:240,children:e.jsx("span",{role:"img","aria-label":"Switch off to leave the role filters out",style:{display:"inline-flex"},children:e.jsx(R,{name:"info",size:16})})})]}),e.jsx("div",{style:o.rolesOn?void 0:{opacity:.5,pointerEvents:"none"},"aria-disabled":!o.rolesOn,children:e.jsx(G,{value:o.roleTerm,placeholder:"Search",onChange:l=>f({...o,roleTerm:l.target.value}),onClear:()=>f({...o,roleTerm:""})})}),W(le,!o.rolesOn)]})]}),E==="all"&&e.jsx("div",{style:{margin:"0 24px",paddingTop:16,flexShrink:0,borderTop:"1px solid var(--palette-neutral-0)"},children:e.jsx(be,{filters:oe,defaultExpanded:!1,onRemove:l=>{se(r=>r.filter(m=>m.id!==l)),y==null||y(l)},onShare:I})}),e.jsx(xe,{variant:"sticky-panel",leftActions:[{label:"Cancel",variant:"secondary",onClick:t}],rightActions:[{label:"Save filters",variant:"secondary",onClick:()=>q==null?void 0:q(o)},{label:"Apply",variant:"primary",disabled:!de,onClick:()=>i(o)}]})]})})}N.__docgenInfo={description:"",methods:[],displayName:"ProjectsFiltersSidePanel",props:{open:{required:!0,tsType:{name:"boolean"},description:""},onClose:{required:!0,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},value:{required:!1,tsType:{name:"signature",type:"object",raw:`{
  /** Search box of the Engagements section */
  engagementTerm: string;
  /** The Roles switch: off = the role fields are disabled and do not filter */
  rolesOn: boolean;
  /** Search box of the Roles section */
  roleTerm: string;
  /** Field id → picked option ids ("engagement.<field>" / "role.<field>") */
  fields: Record<string, string[]>;
}`,signature:{properties:[{key:"engagementTerm",value:{name:"string",required:!0},description:"Search box of the Engagements section"},{key:"rolesOn",value:{name:"boolean",required:!0},description:"The Roles switch: off = the role fields are disabled and do not filter"},{key:"roleTerm",value:{name:"string",required:!0},description:"Search box of the Roles section"},{key:"fields",value:{name:"Record",elements:[{name:"string"},{name:"Array",elements:[{name:"string"}],raw:"string[]"}],raw:"Record<string, string[]>",required:!0},description:'Field id → picked option ids ("engagement.<field>" / "role.<field>")'}]}},description:"What is applied now (every opening starts from it)",defaultValue:{value:'{ engagementTerm: "", rolesOn: true, roleTerm: "", fields: {} }',computed:!1}},onApply:{required:!0,tsType:{name:"signature",type:"function",raw:"(value: ProjectsFiltersValue) => void",signature:{arguments:[{type:{name:"signature",type:"object",raw:`{
  /** Search box of the Engagements section */
  engagementTerm: string;
  /** The Roles switch: off = the role fields are disabled and do not filter */
  rolesOn: boolean;
  /** Search box of the Roles section */
  roleTerm: string;
  /** Field id → picked option ids ("engagement.<field>" / "role.<field>") */
  fields: Record<string, string[]>;
}`,signature:{properties:[{key:"engagementTerm",value:{name:"string",required:!0},description:"Search box of the Engagements section"},{key:"rolesOn",value:{name:"boolean",required:!0},description:"The Roles switch: off = the role fields are disabled and do not filter"},{key:"roleTerm",value:{name:"string",required:!0},description:"Search box of the Roles section"},{key:"fields",value:{name:"Record",elements:[{name:"string"},{name:"Array",elements:[{name:"string"}],raw:"string[]"}],raw:"Record<string, string[]>",required:!0},description:'Field id → picked option ids ("engagement.<field>" / "role.<field>")'}]}},name:"value"}],return:{name:"void"}}},description:"Apply was clicked"},onLive:{required:!1,tsType:{name:"signature",type:"function",raw:"(value: ProjectsFiltersValue) => void",signature:{arguments:[{type:{name:"signature",type:"object",raw:`{
  /** Search box of the Engagements section */
  engagementTerm: string;
  /** The Roles switch: off = the role fields are disabled and do not filter */
  rolesOn: boolean;
  /** Search box of the Roles section */
  roleTerm: string;
  /** Field id → picked option ids ("engagement.<field>" / "role.<field>") */
  fields: Record<string, string[]>;
}`,signature:{properties:[{key:"engagementTerm",value:{name:"string",required:!0},description:"Search box of the Engagements section"},{key:"rolesOn",value:{name:"boolean",required:!0},description:"The Roles switch: off = the role fields are disabled and do not filter"},{key:"roleTerm",value:{name:"string",required:!0},description:"Search box of the Roles section"},{key:"fields",value:{name:"Record",elements:[{name:"string"},{name:"Array",elements:[{name:"string"}],raw:"string[]"}],raw:"Record<string, string[]>",required:!0},description:'Field id → picked option ids ("engagement.<field>" / "role.<field>")'}]}},name:"value"}],return:{name:"void"}}},description:"With Auto refresh on: every change, as it is made"},options:{required:!1,tsType:{name:"Record",elements:[{name:"string"},{name:"Array",elements:[{name:"signature",type:"object",raw:`{
  id: string;
  label: string;
  subLabel?: string;
  /** Actions dropdown only: icon before the label (16px). The label may then wrap onto more lines, the icon stays on the first one. */
  icon?: IconName;
  /** Actions dropdown only: greyed out and not clickable (e.g. an action that does not apply right now) */
  disabled?: boolean;
  /** Selection dropdown only: the item opens a second dropdown beside it with these items (a caret-right at its right); choosing one of them selects it */
  submenu?: DropdownItem[];
}`,signature:{properties:[{key:"id",value:{name:"string",required:!0}},{key:"label",value:{name:"string",required:!0}},{key:"subLabel",value:{name:"string",required:!1}},{key:"icon",value:{name:"union",raw:`| "activity-feed" | "add" | "admin" | "ai"
| "arrow-down" | "arrow-left" | "arrow-right" | "arrow-up"
| "audit-planner" | "booking" | "calendar"
| "caret-down" | "caret-left" | "caret-right" | "caret-up"
| "chat" | "check" | "chevron-down" | "chevron-left" | "chevron-right" | "chevron-up"
| "cross" | "down" | "edit" | "engagement" | "error"
| "core"
| "development"
| "forbidden"
| "help" | "hidden" | "history" | "hourglass-half" | "info" | "insights"
| "language"
| "learning"
| "link"
| "substitute-parent-child" | "links" | "list" | "location" | "locked" | "logout"
| "mail" | "mandatory" | "marketplace" | "menu-horizontal" | "menu-vertical"
| "merge" | "missing" | "money" | "move"
| "note" | "notifications" | "open" | "pin" | "profile"
| "question" | "reassign" | "refresh" | "remove" | "reports" | "role"
| "save" | "search" | "share" | "shown" | "side-panel" | "skills-framework"
| "smart-allocation" | "sort" | "split" | "subtract"
| "table" | "tag" | "tag-engagements" | "tag-roles" | "undo" | "unseen" | "up" | "user-filled"
| "verified" | "verified-credly" | "verified-others"
| "warning" | "workflow" | "zoom-in" | "zoom-out"
| "heart" | "placeholder-profile" | "suggested" | "timeline"
| "filter" | "filter-clean" | "home"
// New icons
| "add-profile" | "ai-agent"
| "arrow-2-directions" | "arrow-2-directions-vertical" | "arrow-4-directions"
| "availability" | "baby" | "bag" | "bell" | "book" | "bubbles" | "bug"
| "bulk" | "bulk-move"
| "calendar-clash" | "calendar-delete" | "calendar-misaligned"
| "car" | "certificate" | "clock" | "close-role" | "collapse" | "compare"
| "copy" | "cost" | "created" | "department" | "dot" | "dot-big" | "duplicate"
| "engagement-audit" | "expand" | "expand-all" | "expanded-all"
| "download" | "export" | "extend" | "face-smile" | "facebook"
| "filter-applied" | "filter2" | "fire" | "flower-spa" | "folder"
| "ghost" | "head-heart" | "heatmap" | "hierarchical"
| "hourglass-empty" | "house-laptop" | "house-user"
| "import" | "industry" | "instagram" | "key" | "keyboard" | "linkedin"
| "manage-roles" | "mobile" | "mouse-cursor" | "non-demand"
| "overbooking" | "overbooking-acknowledged" | "overbooking-potential" | "owner"
| "palm-tree" | "paper-clip" | "paper-plane" | "propilot" | "path" | "pen"
| "person-minus" | "pf-logo" | "phone" | "plane" | "play" | "postpone"
| "preferences" | "profile-field" | "profiles"
| "refresh-clean" | "refresh-warning" | "remove-all"
| "role-audit" | "rollforward" | "save-add" | "save-remove"
| "sector" | "segment" | "skype" | "skype-for-business" | "snooze"
| "soft-exception" | "split2"
| "substitute-child" | "substitute-parent"
| "target-allocation" | "task" | "teams" | "twitter" | "unpin"
| "user-interest" | "web" | "wine-glass" | "work"`,elements:[{name:"literal",value:'"activity-feed"'},{name:"literal",value:'"add"'},{name:"literal",value:'"admin"'},{name:"literal",value:'"ai"'},{name:"literal",value:'"arrow-down"'},{name:"literal",value:'"arrow-left"'},{name:"literal",value:'"arrow-right"'},{name:"literal",value:'"arrow-up"'},{name:"literal",value:'"audit-planner"'},{name:"literal",value:'"booking"'},{name:"literal",value:'"calendar"'},{name:"literal",value:'"caret-down"'},{name:"literal",value:'"caret-left"'},{name:"literal",value:'"caret-right"'},{name:"literal",value:'"caret-up"'},{name:"literal",value:'"chat"'},{name:"literal",value:'"check"'},{name:"literal",value:'"chevron-down"'},{name:"literal",value:'"chevron-left"'},{name:"literal",value:'"chevron-right"'},{name:"literal",value:'"chevron-up"'},{name:"literal",value:'"cross"'},{name:"literal",value:'"down"'},{name:"literal",value:'"edit"'},{name:"literal",value:'"engagement"'},{name:"literal",value:'"error"'},{name:"literal",value:'"core"'},{name:"literal",value:'"development"'},{name:"literal",value:'"forbidden"'},{name:"literal",value:'"help"'},{name:"literal",value:'"hidden"'},{name:"literal",value:'"history"'},{name:"literal",value:'"hourglass-half"'},{name:"literal",value:'"info"'},{name:"literal",value:'"insights"'},{name:"literal",value:'"language"'},{name:"literal",value:'"learning"'},{name:"literal",value:'"link"'},{name:"literal",value:'"substitute-parent-child"'},{name:"literal",value:'"links"'},{name:"literal",value:'"list"'},{name:"literal",value:'"location"'},{name:"literal",value:'"locked"'},{name:"literal",value:'"logout"'},{name:"literal",value:'"mail"'},{name:"literal",value:'"mandatory"'},{name:"literal",value:'"marketplace"'},{name:"literal",value:'"menu-horizontal"'},{name:"literal",value:'"menu-vertical"'},{name:"literal",value:'"merge"'},{name:"literal",value:'"missing"'},{name:"literal",value:'"money"'},{name:"literal",value:'"move"'},{name:"literal",value:'"note"'},{name:"literal",value:'"notifications"'},{name:"literal",value:'"open"'},{name:"literal",value:'"pin"'},{name:"literal",value:'"profile"'},{name:"literal",value:'"question"'},{name:"literal",value:'"reassign"'},{name:"literal",value:'"refresh"'},{name:"literal",value:'"remove"'},{name:"literal",value:'"reports"'},{name:"literal",value:'"role"'},{name:"literal",value:'"save"'},{name:"literal",value:'"search"'},{name:"literal",value:'"share"'},{name:"literal",value:'"shown"'},{name:"literal",value:'"side-panel"'},{name:"literal",value:'"skills-framework"'},{name:"literal",value:'"smart-allocation"'},{name:"literal",value:'"sort"'},{name:"literal",value:'"split"'},{name:"literal",value:'"subtract"'},{name:"literal",value:'"table"'},{name:"literal",value:'"tag"'},{name:"literal",value:'"tag-engagements"'},{name:"literal",value:'"tag-roles"'},{name:"literal",value:'"undo"'},{name:"literal",value:'"unseen"'},{name:"literal",value:'"up"'},{name:"literal",value:'"user-filled"'},{name:"literal",value:'"verified"'},{name:"literal",value:'"verified-credly"'},{name:"literal",value:'"verified-others"'},{name:"literal",value:'"warning"'},{name:"literal",value:'"workflow"'},{name:"literal",value:'"zoom-in"'},{name:"literal",value:'"zoom-out"'},{name:"literal",value:'"heart"'},{name:"literal",value:'"placeholder-profile"'},{name:"literal",value:'"suggested"'},{name:"literal",value:'"timeline"'},{name:"literal",value:'"filter"'},{name:"literal",value:'"filter-clean"'},{name:"literal",value:'"home"'},{name:"literal",value:'"add-profile"'},{name:"literal",value:'"ai-agent"'},{name:"literal",value:'"arrow-2-directions"'},{name:"literal",value:'"arrow-2-directions-vertical"'},{name:"literal",value:'"arrow-4-directions"'},{name:"literal",value:'"availability"'},{name:"literal",value:'"baby"'},{name:"literal",value:'"bag"'},{name:"literal",value:'"bell"'},{name:"literal",value:'"book"'},{name:"literal",value:'"bubbles"'},{name:"literal",value:'"bug"'},{name:"literal",value:'"bulk"'},{name:"literal",value:'"bulk-move"'},{name:"literal",value:'"calendar-clash"'},{name:"literal",value:'"calendar-delete"'},{name:"literal",value:'"calendar-misaligned"'},{name:"literal",value:'"car"'},{name:"literal",value:'"certificate"'},{name:"literal",value:'"clock"'},{name:"literal",value:'"close-role"'},{name:"literal",value:'"collapse"'},{name:"literal",value:'"compare"'},{name:"literal",value:'"copy"'},{name:"literal",value:'"cost"'},{name:"literal",value:'"created"'},{name:"literal",value:'"department"'},{name:"literal",value:'"dot"'},{name:"literal",value:'"dot-big"'},{name:"literal",value:'"duplicate"'},{name:"literal",value:'"engagement-audit"'},{name:"literal",value:'"expand"'},{name:"literal",value:'"expand-all"'},{name:"literal",value:'"expanded-all"'},{name:"literal",value:'"download"'},{name:"literal",value:'"export"'},{name:"literal",value:'"extend"'},{name:"literal",value:'"face-smile"'},{name:"literal",value:'"facebook"'},{name:"literal",value:'"filter-applied"'},{name:"literal",value:'"filter2"'},{name:"literal",value:'"fire"'},{name:"literal",value:'"flower-spa"'},{name:"literal",value:'"folder"'},{name:"literal",value:'"ghost"'},{name:"literal",value:'"head-heart"'},{name:"literal",value:'"heatmap"'},{name:"literal",value:'"hierarchical"'},{name:"literal",value:'"hourglass-empty"'},{name:"literal",value:'"house-laptop"'},{name:"literal",value:'"house-user"'},{name:"literal",value:'"import"'},{name:"literal",value:'"industry"'},{name:"literal",value:'"instagram"'},{name:"literal",value:'"key"'},{name:"literal",value:'"keyboard"'},{name:"literal",value:'"linkedin"'},{name:"literal",value:'"manage-roles"'},{name:"literal",value:'"mobile"'},{name:"literal",value:'"mouse-cursor"'},{name:"literal",value:'"non-demand"'},{name:"literal",value:'"overbooking"'},{name:"literal",value:'"overbooking-acknowledged"'},{name:"literal",value:'"overbooking-potential"'},{name:"literal",value:'"owner"'},{name:"literal",value:'"palm-tree"'},{name:"literal",value:'"paper-clip"'},{name:"literal",value:'"paper-plane"'},{name:"literal",value:'"propilot"'},{name:"literal",value:'"path"'},{name:"literal",value:'"pen"'},{name:"literal",value:'"person-minus"'},{name:"literal",value:'"pf-logo"'},{name:"literal",value:'"phone"'},{name:"literal",value:'"plane"'},{name:"literal",value:'"play"'},{name:"literal",value:'"postpone"'},{name:"literal",value:'"preferences"'},{name:"literal",value:'"profile-field"'},{name:"literal",value:'"profiles"'},{name:"literal",value:'"refresh-clean"'},{name:"literal",value:'"refresh-warning"'},{name:"literal",value:'"remove-all"'},{name:"literal",value:'"role-audit"'},{name:"literal",value:'"rollforward"'},{name:"literal",value:'"save-add"'},{name:"literal",value:'"save-remove"'},{name:"literal",value:'"sector"'},{name:"literal",value:'"segment"'},{name:"literal",value:'"skype"'},{name:"literal",value:'"skype-for-business"'},{name:"literal",value:'"snooze"'},{name:"literal",value:'"soft-exception"'},{name:"literal",value:'"split2"'},{name:"literal",value:'"substitute-child"'},{name:"literal",value:'"substitute-parent"'},{name:"literal",value:'"target-allocation"'},{name:"literal",value:'"task"'},{name:"literal",value:'"teams"'},{name:"literal",value:'"twitter"'},{name:"literal",value:'"unpin"'},{name:"literal",value:'"user-interest"'},{name:"literal",value:'"web"'},{name:"literal",value:'"wine-glass"'},{name:"literal",value:'"work"'}],required:!1},description:"Actions dropdown only: icon before the label (16px). The label may then wrap onto more lines, the icon stays on the first one."},{key:"disabled",value:{name:"boolean",required:!1},description:"Actions dropdown only: greyed out and not clickable (e.g. an action that does not apply right now)"},{key:"submenu",value:{name:"Array",elements:[{name:"DropdownItem"}],raw:"DropdownItem[]",required:!1},description:"Selection dropdown only: the item opens a second dropdown beside it with these items (a caret-right at its right); choosing one of them selects it"}]}}],raw:"DropdownItem[]"}],raw:"Record<string, DropdownItem[]>"},description:'Options per field id, replacing the sample ones (e.g. { "role.targetAllocation": [{ id: "2026", label: "2026" }] })',defaultValue:{value:"{}",computed:!1}},liveFields:{required:!1,tsType:{name:"Array",elements:[{name:"string"}],raw:"string[]"},description:"Field ids that work. The others do not open; `onUnavailable` is called instead. Default: all of them."},onUnavailable:{required:!1,tsType:{name:"signature",type:"function",raw:"(fieldId: string) => void",signature:{arguments:[{type:{name:"string"},name:"fieldId"}],return:{name:"void"}}},description:""},savedFilters:{required:!1,tsType:{name:"Array",elements:[{name:"signature",type:"object",raw:`{
  id: string;
  label: string;
}`,signature:{properties:[{key:"id",value:{name:"string",required:!0}},{key:"label",value:{name:"string",required:!0}}]}}],raw:"SavedFilter[]"},description:"Saved filters accordion"},onRemoveSaved:{required:!1,tsType:{name:"signature",type:"function",raw:"(id: string) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""},onShareSaved:{required:!1,tsType:{name:"signature",type:"function",raw:"(id: string) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""},onSave:{required:!1,tsType:{name:"signature",type:"function",raw:"(value: ProjectsFiltersValue) => void",signature:{arguments:[{type:{name:"signature",type:"object",raw:`{
  /** Search box of the Engagements section */
  engagementTerm: string;
  /** The Roles switch: off = the role fields are disabled and do not filter */
  rolesOn: boolean;
  /** Search box of the Roles section */
  roleTerm: string;
  /** Field id → picked option ids ("engagement.<field>" / "role.<field>") */
  fields: Record<string, string[]>;
}`,signature:{properties:[{key:"engagementTerm",value:{name:"string",required:!0},description:"Search box of the Engagements section"},{key:"rolesOn",value:{name:"boolean",required:!0},description:"The Roles switch: off = the role fields are disabled and do not filter"},{key:"roleTerm",value:{name:"string",required:!0},description:"Search box of the Roles section"},{key:"fields",value:{name:"Record",elements:[{name:"string"},{name:"Array",elements:[{name:"string"}],raw:"string[]"}],raw:"Record<string, string[]>",required:!0},description:'Field id → picked option ids ("engagement.<field>" / "role.<field>")'}]}},name:"value"}],return:{name:"void"}}},description:'"Save filters" was clicked with this draft'},width:{required:!1,tsType:{name:"number"},description:"Panel width in px (default: 1120, or the window minus 60)"},sections:{required:!1,tsType:{name:"union",raw:'"all" | "roles"',elements:[{name:"literal",value:'"all"'},{name:"literal",value:'"roles"'}]},description:`What the panel shows: "all" (default) = the Engagements accordion, the Roles section and the Saved filters accordion;
"roles" = only the Roles section (for a screen that lists roles, like the Workflow Roles tab).`,defaultValue:{value:'"all"',computed:!1}}}};const Me={title:"Side Panels/Projects Filters",parameters:{layout:"fullscreen",viewport:{defaultViewport:"screen1440"},docs:{description:{component:"Projects filters: the panel behind the Filter button of Workflow. Header: Filters, Clear, Auto refresh and close. Engagements section (collapsible): search and a 4-column grid (Sold, Chargeable, Template, State, Starts within, Workflow state, Starting soon, Job code, Source ID, Owner, Participant, Principal Owner, Requested by, Service Line Group, Rollforward source / target). Roles section (switch with info): search and the same kind of grid, plus **Target allocation** (multi-select): add one or more allocations and Apply to see only the roles that belong to them. Selects are multi-selects (“2 selected”). Apply sends the draft; with Auto refresh on every change is sent as it is made. Saved filters sit at the bottom."}}}},j=()=>{const[a,t]=v.useState(!0),[s,i]=v.useState(x),d=ne(s);return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(Z,{activeId:"workflow"}),e.jsx("div",{style:{flex:1,padding:32,display:"flex",flexDirection:"column",gap:16},children:e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:12},children:[d.length>0&&e.jsx(U,{filters:d,onRemove:u=>i(p=>u==="engagementTerm"?{...p,engagementTerm:""}:u==="roleTerm"?{...p,roleTerm:""}:{...p,fields:{...p.fields,[u]:[]}}),onClearAll:()=>i(x)}),e.jsx("div",{style:{marginLeft:"auto"},children:e.jsx(F,{kind:"icon",size:"regular",title:"Filter",onClick:()=>t(!0),children:e.jsx(R,{name:d.length?"filter-applied":"filter",size:16})})})]})}),e.jsx(N,{open:a,onClose:()=>t(!1),value:s,onApply:u=>{i(u),t(!1)}})]})},b=()=>{const[a,t]=v.useState(!0),[s,i]=v.useState(x),d=ne(s);return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(Z,{activeId:"workflow"}),e.jsx("div",{style:{flex:1,padding:32,display:"flex",flexDirection:"column",gap:16},children:e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:12},children:[d.length>0&&e.jsx(U,{filters:d,onRemove:u=>i(p=>u==="roleTerm"?{...p,roleTerm:""}:{...p,fields:{...p.fields,[u]:[]}}),onClearAll:()=>i(x)}),e.jsx("div",{style:{marginLeft:"auto"},children:e.jsx(F,{kind:"icon",size:"regular",title:"Filter",onClick:()=>t(!0),children:e.jsx(R,{name:d.length?"filter-applied":"filter",size:16})})})]})}),e.jsx(N,{sections:"roles",open:a,onClose:()=>t(!1),value:s,onApply:u=>{i(u),t(!1)}})]})};b.parameters={docs:{description:{story:'`sections="roles"`: only the Roles section (no Engagements accordion, no Saved filters), for a screen that lists roles such as the Workflow Roles tab. Assignee (select) and Delta (Yes / No) are role filters too.'}}};j.__docgenInfo={description:"",methods:[],displayName:"ProjectsFilters"};b.__docgenInfo={description:"",methods:[],displayName:"RolesOnly"};var H,Y,M;j.parameters={...j.parameters,docs:{...(H=j.parameters)==null?void 0:H.docs,source:{originalSource:`() => {
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<ProjectsFiltersValue>(NO_PROJECTS_FILTERS);
  const pills = projectsFilterPills(applied);
  return <div style={{
    display: "flex",
    height: "100vh",
    background: "var(--palette-neutral-2)"
  }}>
      <Navbar activeId="workflow" />
      <div style={{
      flex: 1,
      padding: 32,
      display: "flex",
      flexDirection: "column",
      gap: 16
    }}>
        <div style={{
        display: "flex",
        alignItems: "center",
        gap: 12
      }}>
          {pills.length > 0 && <FiltersApplied filters={pills} onRemove={id => setApplied(v => id === "engagementTerm" ? {
          ...v,
          engagementTerm: ""
        } : id === "roleTerm" ? {
          ...v,
          roleTerm: ""
        } : {
          ...v,
          fields: {
            ...v.fields,
            [id]: []
          }
        })} onClearAll={() => setApplied(NO_PROJECTS_FILTERS)} />}
          <div style={{
          marginLeft: "auto"
        }}>
            <Button kind="icon" size="regular" title="Filter" onClick={() => setOpen(true)}><Icon name={pills.length ? "filter-applied" : "filter"} size={16} /></Button>
          </div>
        </div>
      </div>
      <ProjectsFiltersSidePanel open={open} onClose={() => setOpen(false)} value={applied} onApply={v => {
      setApplied(v);
      setOpen(false);
    }} />
    </div>;
}`,...(M=(Y=j.parameters)==null?void 0:Y.docs)==null?void 0:M.source}}};var K,Q,X;b.parameters={...b.parameters,docs:{...(K=b.parameters)==null?void 0:K.docs,source:{originalSource:`() => {
  const [open, setOpen] = useState(true);
  const [applied, setApplied] = useState<ProjectsFiltersValue>(NO_PROJECTS_FILTERS);
  const pills = projectsFilterPills(applied);
  return <div style={{
    display: "flex",
    height: "100vh",
    background: "var(--palette-neutral-2)"
  }}>
      <Navbar activeId="workflow" />
      <div style={{
      flex: 1,
      padding: 32,
      display: "flex",
      flexDirection: "column",
      gap: 16
    }}>
        <div style={{
        display: "flex",
        alignItems: "center",
        gap: 12
      }}>
          {pills.length > 0 && <FiltersApplied filters={pills} onRemove={id => setApplied(v => id === "roleTerm" ? {
          ...v,
          roleTerm: ""
        } : {
          ...v,
          fields: {
            ...v.fields,
            [id]: []
          }
        })} onClearAll={() => setApplied(NO_PROJECTS_FILTERS)} />}
          <div style={{
          marginLeft: "auto"
        }}>
            <Button kind="icon" size="regular" title="Filter" onClick={() => setOpen(true)}><Icon name={pills.length ? "filter-applied" : "filter"} size={16} /></Button>
          </div>
        </div>
      </div>
      <ProjectsFiltersSidePanel sections="roles" open={open} onClose={() => setOpen(false)} value={applied} onApply={v => {
      setApplied(v);
      setOpen(false);
    }} />
    </div>;
}`,...(X=(Q=b.parameters)==null?void 0:Q.docs)==null?void 0:X.source}}};const Ke=["ProjectsFilters","RolesOnly"];export{j as ProjectsFilters,b as RolesOnly,Ke as __namedExportsOrder,Me as default};
