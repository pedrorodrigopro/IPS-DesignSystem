import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as n}from"./index-DhMLlvMY.js";import{R as Fe,a as Ie,r as Ve,b as i,H as Ae,M,V as je,O as Ee,c as Me,S as P,I as _e,d as Le,e as De}from"./role_panel-vUUXcSuJ.js";import{N as Pe}from"./navbar-CtjUOLH1.js";import{P as Ue}from"./layout-DR1-_U9c.js";import{H as Ne}from"./header-CoQXVZSU.js";import{N as ze}from"./navigation-Clzzb2Dj.js";import{T as _}from"./tile-2UbfjZnD.js";import{A as Qe}from"./accordion-BNDJDGZY.js";import{A as We}from"./actions-8j5FeXd4.js";import{B as E}from"./button-CZ01thgQ.js";import{e as $e}from"./cv_exporter-baVwJln2.js";import"./_commonjsHelpers-CqkleIqs.js";import"./edit_form_parts-CatZYxhd.js";import"./index-2UU9FgV2.js";import"./index-D7lG0nq1.js";import"./side_panel-BpkywXw5.js";import"./index-Dd5QUkq_.js";import"./role_subtitle-CC-c1BNe.js";import"./pill-BscwqL6M.js";import"./icon-Do_PrHCp.js";import"./divider-CKitOyrn.js";import"./dropdown-DiggcNZQ.js";import"./avatar-DzCkQh3P.js";import"./input-iF3T5nYH.js";import"./page_header-D3hViMNs.js";import"./breadcrumbs-8Hp0weBQ.js";import"./toggle-CmJvZA_K.js";import"./workforce_member-Cq5Pee5n.js";import"./tooltip-CfgRuyaf.js";import"./slider-BLxsdj5C.js";import"./progress_bar-DD5v814R.js";import"./card-C3yiClOF.js";import"./button_group-BzQzNXYK.js";import"./skill-DhYpTFb6.js";import"./language_filter-oGXc3x0T.js";import"./switch-C9ik1qDg.js";import"./alert-Du6iqMGf.js";import"./empty_state-DTaqkXUD.js";import"./checkbox-Dd9w011Z.js";import"./relabel_custom_fields_side_panel-FWT7i2RE.js";import"./loading-CDoiP5Xh.js";import"./pp_bubble-DOPJhvqj.js";import"./pp_chat_input-CjEauQB6.js";import"./pp_suggestion_card-CPN9dMYl.js";import"./modal-Dua-ujzx.js";import"./pp_preview_banner-C1TPj0CD.js";const Xe=344;function B({variant:t="create",initial:a,onCancel:R,onSubmit:c}){const s=t==="create",[O,Be]=n.useState(a??(s?Fe:Ie)),o=Ve(O,Be),[Oe,H]=n.useState(o[0].id),A=n.useRef(null),j=n.useRef(!1),F=()=>{if(j.current)return;const r=A.current;if(!r)return;const l=r.getBoundingClientRect().top;let d=o[0].id;for(const I of o){const V=document.getElementById(`role-form-${I.id}`);V&&V.getBoundingClientRect().top-l<=48&&(d=I.id)}r.scrollTop+r.clientHeight>=r.scrollHeight-2&&(d=o[o.length-1].id),H(d)};n.useEffect(()=>{F()},[]);const He=r=>{const l=A.current,d=document.getElementById(`role-form-${r}`);!l||!d||(H(r),j.current=!0,l.scrollTo({top:l.scrollTop+d.getBoundingClientRect().top-l.getBoundingClientRect().top,behavior:"smooth"}),window.setTimeout(()=>{j.current=!1},600))},u=r=>c==null?void 0:c(r,O);return e.jsx("div",{style:{display:"flex",height:"var(--ips-vh, 100vh)",overflow:"hidden"},children:e.jsx(Ue,{navbar:e.jsx(Pe,{activeId:"create"}),variant:"fluid",children:e.jsxs("div",{style:{display:"flex",flexDirection:"column",flex:1,minHeight:0},children:[e.jsx("div",{style:{padding:"0 24px 16px"},children:e.jsx(Ne,{size:"page",title:s?"Create role":"Edit role"})}),e.jsxs("div",{style:{display:"flex",gap:16,padding:"0 24px",flex:1,minHeight:0,alignItems:"flex-start"},children:[e.jsx(_,{tileStyle:"highlight",padding:"screen",style:{width:Xe,flexShrink:0},children:e.jsx(ze,{orientation:"vertical",fillWidth:!0,tabs:o.map(r=>({id:r.id,label:r.title,...r.badge!==void 0?{badge:r.badge}:{}})),activeId:Oe,onChange:He})}),e.jsx("div",{ref:A,onScroll:F,style:{flex:1,minWidth:0,height:"100%",overflowY:"auto",display:"flex",flexDirection:"column",gap:16,paddingBottom:24},children:o.map(r=>e.jsx("div",{id:`role-form-${r.id}`,style:{flexShrink:0},children:e.jsx(_,{tileStyle:"highlight",padding:"screen",children:e.jsx(Qe,{title:r.title,size:"heading5",defaultExpanded:!0,actions:r.actions,children:r.body?e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:16,paddingTop:8},children:r.body}):null})})},r.id))})]}),e.jsx(We,{variant:"sticky-screen",insetX:24,leftActions:[{label:"Cancel",variant:"secondary",onClick:R}],rightActions:s?[{label:"Create draft",variant:"secondary",onClick:()=>u("draft")}]:[],rightContent:s?e.jsxs(e.Fragment,{children:[e.jsx($e,{label:"Create and Add new",variant:"secondary",onClick:()=>u("add-new"),items:[{id:"add-similar",label:"Create and Add similar"}],onSelect:()=>u("add-new")}),e.jsx(E,{kind:"primary",size:"regular",onClick:()=>u("done"),children:"Create and Done"})]}):e.jsx(E,{kind:"primary",size:"regular",onClick:()=>u("update"),children:"Update"})})]})})})}B.__docgenInfo={description:"",methods:[],displayName:"RoleFormScreen",props:{variant:{required:!1,tsType:{name:"union",raw:'"create" | "edit"',elements:[{name:"literal",value:'"create"'},{name:"literal",value:'"edit"'}]},description:`"create": Create role (empty form); "edit": Edit role (the role's data)`,defaultValue:{value:'"create"',computed:!1}},initial:{required:!1,tsType:{name:"signature",type:"object",raw:`{
  template: string;
  title: string; vacancies: string; engagement: string; description: string; expiry: string; replyBy: string; assignee: string; bookingCategory: string;
  essential: string[]; supporting: string[]; hardFilter: string[];
  availability: number; timeRules: boolean; rules: TimeRule[];
  attributes: RoleAttributes;
  attachments: string[];
  privacy: string; chat: string; interestQuestions: boolean; question: string;
}`,signature:{properties:[{key:"template",value:{name:"string",required:!0}},{key:"title",value:{name:"string",required:!0}},{key:"vacancies",value:{name:"string",required:!0}},{key:"engagement",value:{name:"string",required:!0}},{key:"description",value:{name:"string",required:!0}},{key:"expiry",value:{name:"string",required:!0}},{key:"replyBy",value:{name:"string",required:!0}},{key:"assignee",value:{name:"string",required:!0}},{key:"bookingCategory",value:{name:"string",required:!0}},{key:"essential",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"supporting",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"hardFilter",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"availability",value:{name:"number",required:!0}},{key:"timeRules",value:{name:"boolean",required:!0}},{key:"rules",value:{name:"Array",elements:[{name:"signature",type:"object",raw:"{ start: string; end: string; maxHours: string; timeRequired: string; unit: string; period: string; requiredPct: string }",signature:{properties:[{key:"start",value:{name:"string",required:!0}},{key:"end",value:{name:"string",required:!0}},{key:"maxHours",value:{name:"string",required:!0}},{key:"timeRequired",value:{name:"string",required:!0}},{key:"unit",value:{name:"string",required:!0}},{key:"period",value:{name:"string",required:!0}},{key:"requiredPct",value:{name:"string",required:!0}}]}}],raw:"TimeRule[]",required:!0}},{key:"attributes",value:{name:"signature",type:"object",raw:`{
  talentPool: string; grade: string; clients: string; industry: string; priority: string;
  businessUnit: string; serviceLine: string; capability: string; talentModel: string; clientSector: string;
}`,signature:{properties:[{key:"talentPool",value:{name:"string",required:!0}},{key:"grade",value:{name:"string",required:!0}},{key:"clients",value:{name:"string",required:!0}},{key:"industry",value:{name:"string",required:!0}},{key:"priority",value:{name:"string",required:!0}},{key:"businessUnit",value:{name:"string",required:!0}},{key:"serviceLine",value:{name:"string",required:!0}},{key:"capability",value:{name:"string",required:!0}},{key:"talentModel",value:{name:"string",required:!0}},{key:"clientSector",value:{name:"string",required:!0}}]},required:!0}},{key:"attachments",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"privacy",value:{name:"string",required:!0}},{key:"chat",value:{name:"string",required:!0}},{key:"interestQuestions",value:{name:"boolean",required:!0}},{key:"question",value:{name:"string",required:!0}}]}},description:'Starting values (default: an empty role for create, the "Matches - Ordering" role for edit)'},onCancel:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},onSubmit:{required:!1,tsType:{name:"signature",type:"function",raw:"(kind: RoleFormSubmit, data: RoleFormData) => void",signature:{arguments:[{type:{name:"union",raw:'"draft" | "add-new" | "done" | "update"',elements:[{name:"literal",value:'"draft"'},{name:"literal",value:'"add-new"'},{name:"literal",value:'"done"'},{name:"literal",value:'"update"'}]},name:"kind"},{type:{name:"signature",type:"object",raw:`{
  template: string;
  title: string; vacancies: string; engagement: string; description: string; expiry: string; replyBy: string; assignee: string; bookingCategory: string;
  essential: string[]; supporting: string[]; hardFilter: string[];
  availability: number; timeRules: boolean; rules: TimeRule[];
  attributes: RoleAttributes;
  attachments: string[];
  privacy: string; chat: string; interestQuestions: boolean; question: string;
}`,signature:{properties:[{key:"template",value:{name:"string",required:!0}},{key:"title",value:{name:"string",required:!0}},{key:"vacancies",value:{name:"string",required:!0}},{key:"engagement",value:{name:"string",required:!0}},{key:"description",value:{name:"string",required:!0}},{key:"expiry",value:{name:"string",required:!0}},{key:"replyBy",value:{name:"string",required:!0}},{key:"assignee",value:{name:"string",required:!0}},{key:"bookingCategory",value:{name:"string",required:!0}},{key:"essential",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"supporting",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"hardFilter",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"availability",value:{name:"number",required:!0}},{key:"timeRules",value:{name:"boolean",required:!0}},{key:"rules",value:{name:"Array",elements:[{name:"signature",type:"object",raw:"{ start: string; end: string; maxHours: string; timeRequired: string; unit: string; period: string; requiredPct: string }",signature:{properties:[{key:"start",value:{name:"string",required:!0}},{key:"end",value:{name:"string",required:!0}},{key:"maxHours",value:{name:"string",required:!0}},{key:"timeRequired",value:{name:"string",required:!0}},{key:"unit",value:{name:"string",required:!0}},{key:"period",value:{name:"string",required:!0}},{key:"requiredPct",value:{name:"string",required:!0}}]}}],raw:"TimeRule[]",required:!0}},{key:"attributes",value:{name:"signature",type:"object",raw:`{
  talentPool: string; grade: string; clients: string; industry: string; priority: string;
  businessUnit: string; serviceLine: string; capability: string; talentModel: string; clientSector: string;
}`,signature:{properties:[{key:"talentPool",value:{name:"string",required:!0}},{key:"grade",value:{name:"string",required:!0}},{key:"clients",value:{name:"string",required:!0}},{key:"industry",value:{name:"string",required:!0}},{key:"priority",value:{name:"string",required:!0}},{key:"businessUnit",value:{name:"string",required:!0}},{key:"serviceLine",value:{name:"string",required:!0}},{key:"capability",value:{name:"string",required:!0}},{key:"talentModel",value:{name:"string",required:!0}},{key:"clientSector",value:{name:"string",required:!0}}]},required:!0}},{key:"attachments",value:{name:"Array",elements:[{name:"string"}],raw:"string[]",required:!0}},{key:"privacy",value:{name:"string",required:!0}},{key:"chat",value:{name:"string",required:!0}},{key:"interestQuestions",value:{name:"boolean",required:!0}},{key:"question",value:{name:"string",required:!0}}]}},name:"data"}],return:{name:"void"}}},description:""}}};const Ut={title:"Screens/Role",parameters:{layout:"fullscreen",viewport:{defaultViewport:"screen1440"},docs:{description:{component:"Role screen — 5 tabs fully implemented using IPS Tile containers with the padding system. Shortlist tab: match cards with Approve/Reject actions, Review module, filter sidebar. ⚠️ Interested tab pending."}}}},m={name:"Overview",parameters:{docs:{description:{story:"A Booked role: the Availability block ends with its requested and booked hours and the Delta (booked − requested): 150/300h, Δ -150h."}}},render:()=>{const[t,a]=n.useState("overview");return e.jsxs(i,{activeTab:t,onTabChange:a,wfState:"booked",children:[t==="overview"&&e.jsx(Ee,{}),t==="matches"&&e.jsx(M,{vacancies:je}),t==="vacancies"&&e.jsx(Me,{}),t==="history"&&e.jsx(Ae,{}),t==="shortlist"&&e.jsx(P,{}),t==="interested"&&e.jsx(_e,{})]})}},p={name:"Overview — not booked",parameters:{docs:{description:{story:"A role that is not booked nor confirmed has nothing booked, so its Delta is always negative (red-0): 0/300h, Δ -300h."}}},render:()=>{const[t,a]=n.useState("overview");return e.jsx(i,{activeTab:t,onTabChange:a,children:e.jsx(Ee,{booked:0})})}},g={name:"Matches",parameters:{docs:{description:{story:"A role that is not booked yet: the Vacancies booked block shows 0/1 vacancies booked, Δ -300h and an empty bar."}}},render:()=>{const[t,a]=n.useState("matches");return e.jsx(i,{activeTab:t,onTabChange:a,children:e.jsx(M,{})})}},h={name:"Matches — booked",parameters:{docs:{description:{story:"A Booked role: 1/1 vacancies booked, 150/300h, Δ -150h in red-0, orange bar (hours still missing)."}}},render:()=>{const[t,a]=n.useState("matches");return e.jsx(i,{activeTab:t,onTabChange:a,wfState:"booked",children:e.jsx(M,{vacancies:je})})}},b={name:"Vacancies",render:()=>{const[t,a]=n.useState("vacancies");return e.jsx(i,{activeTab:t,onTabChange:a,children:e.jsx(Me,{})})}},v={name:"History",render:()=>{const[t,a]=n.useState("history");return e.jsx(i,{activeTab:t,onTabChange:a,children:e.jsx(Ae,{})})}},y={name:"Shortlist",parameters:{docs:{description:{story:"A Booked role: the Vacancies booked block shows 1/1 vacancies booked, 150/300h, Δ -150h in red-0 and an orange bar (hours still missing)."}}},render:()=>{const[t,a]=n.useState("shortlist");return e.jsx(i,{activeTab:t,onTabChange:a,wfState:"booked",children:e.jsx(P,{})})}},k={name:"Shortlist — fully booked",parameters:{docs:{description:{story:"A Confirmed role, fully booked: both people are listed on the vacancy, 300/300h, Δ 0h in green-0 and a green bar."}}},render:()=>{const[t,a]=n.useState("shortlist");return e.jsx(i,{activeTab:t,onTabChange:a,wfState:"confirmed",children:e.jsx(P,{vacancies:Le})})}};function C({defaultTab:t,booked:a=150,wfState:R}){const[c,s]=n.useState(!0);return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(Pe,{activeId:"workflow"}),e.jsx("div",{style:{flex:1,display:"flex",alignItems:"center",justifyContent:"center"},children:e.jsx(E,{kind:"primary",size:"regular",onClick:()=>s(!0),children:"Open role"})}),e.jsx(De,{open:c,onClose:()=>s(!1),defaultTab:t,booked:a,wfState:R})]})}const f={name:"Side panel — Overview",parameters:{docs:{description:{story:"The Role screen in a 900px side panel (RolePanel): same tabs (Overview, Interested, Matches, Shortlist, Vacancies, History), no breadcrumbs. The header has the role icon, title (heading 4, like the other side panels), type label, the workflow state pill / ID / state / privacy subtitle, and at the right a menu button with every action of the screen (Edit, Manage roles, Owner, Tag, Booking engine, Share) and the close icon. Two-column tabs (Overview, Matches, Shortlist, Vacancies, History) show the left column on top, full width, and the right column under it."}}},render:()=>e.jsx(C,{})},S={name:"Side panel — Matches",render:()=>e.jsx(C,{defaultTab:"matches"})},T={name:"Side panel — Shortlist",render:()=>e.jsx(C,{defaultTab:"shortlist",wfState:"confirmed",booked:300})},w={name:"Side panel — Edit",parameters:{docs:{description:{story:"Click the Edit icon of the header: the panel shows the Edit role form, the same form (role_form.tsx) as the Create role (page) and Edit role (page) stories (Role type, Basic information, Skills frameworks, Matching attributes, Availability requirements, Attributes, Attachments, Privacy, Chat, Interest questions). Footer: Close | Update; Update keeps the title in the header."}}},render:()=>e.jsx(C,{})},q={name:"Create role (page)",parameters:{docs:{description:{story:"Create role page (Figma Role form 2526:572330). Left: a vertical Navigation with one tab per section (follows the scroll; a click scrolls to it). Right: one Tile per section, each an Accordion: Role type, Basic information, Skills frameworks, Matching attributes (Essential / Supporting / Hard filter skills), Availability requirements (percentage slider and Time rules carousel), Attributes, Attachments, Privacy, Chat, Interest questions. Footer: Cancel | Create draft, Create and Add new ▾, Create and Done. The same form (role_form.tsx) feeds the Edit role side panel (story “Side panel — Edit”)."}}},render:()=>e.jsx(B,{variant:"create"})},x={name:"Edit role (page)",parameters:{docs:{description:{story:"The same page for an existing role: title “Edit role”, the role's values filled in, footer Cancel | Update. Same form (role_form.tsx) as the “Side panel — Edit” story."}}},render:()=>e.jsx(B,{variant:"edit"})};var L,D,U;m.parameters={...m.parameters,docs:{...(L=m.parameters)==null?void 0:L.docs,source:{originalSource:`{
  name: "Overview",
  parameters: {
    docs: {
      description: {
        story: "A Booked role: the Availability block ends with its requested and booked hours and the Delta (booked − requested): 150/300h, Δ -150h."
      }
    }
  },
  render: () => {
    const [tab, setTab] = useState("overview");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="booked">
        {tab === "overview" && <OverviewTab />}
        {tab === "matches" && <MatchesTab vacancies={VAC_PARTIAL} />}
        {tab === "vacancies" && <VacanciesTab />}
        {tab === "history" && <HistoryTab />}
        {tab === "shortlist" && <ShortlistTab />}
        {tab === "interested" && <InterestedTab />}
      </RoleShell>;
  }
}`,...(U=(D=m.parameters)==null?void 0:D.docs)==null?void 0:U.source}}};var N,z,Q;p.parameters={...p.parameters,docs:{...(N=p.parameters)==null?void 0:N.docs,source:{originalSource:`{
  name: "Overview — not booked",
  parameters: {
    docs: {
      description: {
        story: "A role that is not booked nor confirmed has nothing booked, so its Delta is always negative (red-0): 0/300h, Δ -300h."
      }
    }
  },
  render: () => {
    const [tab, setTab] = useState("overview");
    return <RoleShell activeTab={tab} onTabChange={setTab}><OverviewTab booked={0} /></RoleShell>;
  }
}`,...(Q=(z=p.parameters)==null?void 0:z.docs)==null?void 0:Q.source}}};var W,$,X;g.parameters={...g.parameters,docs:{...(W=g.parameters)==null?void 0:W.docs,source:{originalSource:`{
  name: "Matches",
  parameters: {
    docs: {
      description: {
        story: "A role that is not booked yet: the Vacancies booked block shows 0/1 vacancies booked, Δ -300h and an empty bar."
      }
    }
  },
  render: () => {
    const [tab, setTab] = useState("matches");
    return <RoleShell activeTab={tab} onTabChange={setTab}><MatchesTab /></RoleShell>;
  }
}`,...(X=($=g.parameters)==null?void 0:$.docs)==null?void 0:X.source}}};var Y,G,J;h.parameters={...h.parameters,docs:{...(Y=h.parameters)==null?void 0:Y.docs,source:{originalSource:`{
  name: "Matches — booked",
  parameters: {
    docs: {
      description: {
        story: "A Booked role: 1/1 vacancies booked, 150/300h, Δ -150h in red-0, orange bar (hours still missing)."
      }
    }
  },
  render: () => {
    const [tab, setTab] = useState("matches");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="booked"><MatchesTab vacancies={VAC_PARTIAL} /></RoleShell>;
  }
}`,...(J=(G=h.parameters)==null?void 0:G.docs)==null?void 0:J.source}}};var K,Z,ee;b.parameters={...b.parameters,docs:{...(K=b.parameters)==null?void 0:K.docs,source:{originalSource:`{
  name: "Vacancies",
  render: () => {
    const [tab, setTab] = useState("vacancies");
    return <RoleShell activeTab={tab} onTabChange={setTab}><VacanciesTab /></RoleShell>;
  }
}`,...(ee=(Z=b.parameters)==null?void 0:Z.docs)==null?void 0:ee.source}}};var te,re,ae;v.parameters={...v.parameters,docs:{...(te=v.parameters)==null?void 0:te.docs,source:{originalSource:`{
  name: "History",
  render: () => {
    const [tab, setTab] = useState("history");
    return <RoleShell activeTab={tab} onTabChange={setTab}><HistoryTab /></RoleShell>;
  }
}`,...(ae=(re=v.parameters)==null?void 0:re.docs)==null?void 0:ae.source}}};var ne,ie,se;y.parameters={...y.parameters,docs:{...(ne=y.parameters)==null?void 0:ne.docs,source:{originalSource:`{
  name: "Shortlist",
  parameters: {
    docs: {
      description: {
        story: "A Booked role: the Vacancies booked block shows 1/1 vacancies booked, 150/300h, Δ -150h in red-0 and an orange bar (hours still missing)."
      }
    }
  },
  render: () => {
    const [tab, setTab] = useState("shortlist");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="booked"><ShortlistTab /></RoleShell>;
  }
}`,...(se=(ie=y.parameters)==null?void 0:ie.docs)==null?void 0:se.source}}};var oe,le,de;k.parameters={...k.parameters,docs:{...(oe=k.parameters)==null?void 0:oe.docs,source:{originalSource:`{
  name: "Shortlist — fully booked",
  parameters: {
    docs: {
      description: {
        story: "A Confirmed role, fully booked: both people are listed on the vacancy, 300/300h, Δ 0h in green-0 and a green bar."
      }
    }
  },
  render: () => {
    const [tab, setTab] = useState("shortlist");
    return <RoleShell activeTab={tab} onTabChange={setTab} wfState="confirmed"><ShortlistTab vacancies={VAC_FULL} /></RoleShell>;
  }
}`,...(de=(le=k.parameters)==null?void 0:le.docs)==null?void 0:de.source}}};var ce,ue,me;f.parameters={...f.parameters,docs:{...(ce=f.parameters)==null?void 0:ce.docs,source:{originalSource:`{
  name: "Side panel — Overview",
  parameters: {
    docs: {
      description: {
        story: "The Role screen in a 900px side panel (RolePanel): same tabs (Overview, Interested, Matches, Shortlist, Vacancies, History), no breadcrumbs. The header has the role icon, title (heading 4, like the other side panels), type label, " + "the workflow state pill / ID / state / privacy subtitle, and at the right a menu button with every action of the screen (Edit, Manage roles, Owner, Tag, Booking engine, Share) and the close icon. " + "Two-column tabs (Overview, Matches, Shortlist, Vacancies, History) show the left column on top, full width, and the right column under it."
      }
    }
  },
  render: () => <PanelHost />
}`,...(me=(ue=f.parameters)==null?void 0:ue.docs)==null?void 0:me.source}}};var pe,ge,he;S.parameters={...S.parameters,docs:{...(pe=S.parameters)==null?void 0:pe.docs,source:{originalSource:`{
  name: "Side panel — Matches",
  render: () => <PanelHost defaultTab="matches" />
}`,...(he=(ge=S.parameters)==null?void 0:ge.docs)==null?void 0:he.source}}};var be,ve,ye;T.parameters={...T.parameters,docs:{...(be=T.parameters)==null?void 0:be.docs,source:{originalSource:`{
  name: "Side panel — Shortlist",
  render: () => <PanelHost defaultTab="shortlist" wfState="confirmed" booked={300} />
}`,...(ye=(ve=T.parameters)==null?void 0:ve.docs)==null?void 0:ye.source}}};var ke,fe,Se;w.parameters={...w.parameters,docs:{...(ke=w.parameters)==null?void 0:ke.docs,source:{originalSource:`{
  name: "Side panel — Edit",
  parameters: {
    docs: {
      description: {
        story: "Click the Edit icon of the header: the panel shows the Edit role form, the same form (role_form.tsx) as the Create role (page) and Edit role (page) stories (Role type, Basic information, Skills frameworks, Matching attributes, Availability requirements, Attributes, Attachments, Privacy, Chat, Interest questions). Footer: Close | Update; Update keeps the title in the header."
      }
    }
  },
  render: () => <PanelHost />
}`,...(Se=(fe=w.parameters)==null?void 0:fe.docs)==null?void 0:Se.source}}};var Te,we,qe;q.parameters={...q.parameters,docs:{...(Te=q.parameters)==null?void 0:Te.docs,source:{originalSource:`{
  name: "Create role (page)",
  parameters: {
    docs: {
      description: {
        story: "Create role page (Figma Role form 2526:572330). Left: a vertical Navigation with one tab per section (follows the scroll; a click scrolls to it). Right: one Tile per section, each an Accordion: Role type, Basic information, Skills frameworks, " + "Matching attributes (Essential / Supporting / Hard filter skills), Availability requirements (percentage slider and Time rules carousel), Attributes, Attachments, Privacy, Chat, Interest questions. " + "Footer: Cancel | Create draft, Create and Add new ▾, Create and Done. The same form (role_form.tsx) feeds the Edit role side panel (story “Side panel — Edit”)."
      }
    }
  },
  render: () => <RoleFormScreen variant="create" />
}`,...(qe=(we=q.parameters)==null?void 0:we.docs)==null?void 0:qe.source}}};var xe,Ce,Re;x.parameters={...x.parameters,docs:{...(xe=x.parameters)==null?void 0:xe.docs,source:{originalSource:`{
  name: "Edit role (page)",
  parameters: {
    docs: {
      description: {
        story: "The same page for an existing role: title “Edit role”, the role's values filled in, footer Cancel | Update. Same form (role_form.tsx) as the “Side panel — Edit” story."
      }
    }
  },
  render: () => <RoleFormScreen variant="edit" />
}`,...(Re=(Ce=x.parameters)==null?void 0:Ce.docs)==null?void 0:Re.source}}};const Nt=["Overview","OverviewNotBooked","Matches","MatchesBooked","Vacancies","History","Shortlist","ShortlistFullyBooked","SidePanelOverview","SidePanelMatches","SidePanelShortlist","SidePanelEdit","CreateRole","EditRole"];export{q as CreateRole,x as EditRole,v as History,g as Matches,h as MatchesBooked,m as Overview,p as OverviewNotBooked,y as Shortlist,k as ShortlistFullyBooked,w as SidePanelEdit,S as SidePanelMatches,f as SidePanelOverview,T as SidePanelShortlist,b as Vacancies,Nt as __namedExportsOrder,Ut as default};
