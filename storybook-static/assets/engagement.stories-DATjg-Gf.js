import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as G}from"./index-DhMLlvMY.js";import{E as i,a as N,b as j,c as K,d as C}from"./engagement_panel-ltTwnBXl.js";import{N as D}from"./navbar-CKsppEAL.js";import{B as H}from"./button-CZ01thgQ.js";import"./_commonjsHelpers-CqkleIqs.js";import"./edit_form_parts-CtbW7CYw.js";import"./index-2UU9FgV2.js";import"./index-D7lG0nq1.js";import"./side_panel-BpkywXw5.js";import"./index-Dd5QUkq_.js";import"./navigation-D_Hq2fyL.js";import"./icon-Brbx6m-G.js";import"./role_subtitle-CG5X6iwI.js";import"./pill-m3-I7nTW.js";import"./divider-CKitOyrn.js";import"./dropdown-CFjPOAcf.js";import"./avatar-DzCkQh3P.js";import"./actions-BUB2Xcjr.js";import"./tooltip-CfgRuyaf.js";import"./accordion-BQUxMWh-.js";import"./tile-2UbfjZnD.js";import"./header-Rx7BJwkY.js";import"./input-C5QHCSvP.js";import"./layout-DR1-_U9c.js";import"./page_header-CxlF3KzF.js";import"./breadcrumbs-8Hp0weBQ.js";import"./workforce_member-XQTy2K_9.js";import"./empty_state-XtgQSpwq.js";import"./table-DSCXBfa0.js";import"./checkbox-Dd9w011Z.js";const ve={title:"Screens/Engagement",parameters:{layout:"fullscreen",viewport:{defaultViewport:"screen1440"},docs:{description:{component:"Engagement detail screen — 5 tabs (Overview, Roles, Economics, KPIs, History). Overview + KPIs: Tile selected sidebar + Tile highlight right column. Roles: full-width Tile highlight with table (Role Title, ID, State, WF State, Expiry, Availability, Assignee, ⋮). Economics and History are placeholders."}}}},r={name:"Overview",render:()=>e.jsx(i,{engagement:j,defaultTab:"overview"})},a={name:"Roles",render:()=>e.jsx(i,{engagement:K,defaultTab:"roles"})},n={name:"KPIs",render:()=>e.jsx(i,{engagement:N,defaultTab:"kpis"})};function m({engagement:_,defaultTab:R}){const[k,l]=G.useState(!0);return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(D,{activeId:"workflow"}),e.jsx("div",{style:{flex:1,display:"flex",alignItems:"center",justifyContent:"center"},children:e.jsx(H,{kind:"primary",size:"regular",onClick:()=>l(!0),children:"Open engagement"})}),e.jsx(C,{open:k,onClose:()=>l(!1),engagement:_,defaultTab:R})]})}const L="The Engagement screen in a 900px side panel (EngagementPanel): same tabs and content, no breadcrumbs. The header has the engagement's icon, title (heading 4, like the other side panels) and type label, the state / ID / privacy subtitle, and at the right a menu button with every action of the screen (Edit, Manage roles, Owner, Tag, Booking engine, Share) and the close icon. Two-column tabs (Overview, KPIs) show the left column on top, full width, and the right column under it.",t={name:"Side panel — Overview",parameters:{docs:{description:{story:L}}},render:()=>e.jsx(m,{engagement:j})},s={name:"Side panel — Roles",render:()=>e.jsx(m,{engagement:K,defaultTab:"roles"})},o={name:"Side panel — KPIs",render:()=>e.jsx(m,{engagement:N,defaultTab:"kpis"})};var p,d,c;r.parameters={...r.parameters,docs:{...(p=r.parameters)==null?void 0:p.docs,source:{originalSource:`{
  name: "Overview",
  render: () => <EngagementScreen engagement={ENG_CLOSED} defaultTab="overview" />
}`,...(c=(d=r.parameters)==null?void 0:d.docs)==null?void 0:c.source}}};var g,u,h;a.parameters={...a.parameters,docs:{...(g=a.parameters)==null?void 0:g.docs,source:{originalSource:`{
  name: "Roles",
  render: () => <EngagementScreen engagement={ENG_OPEN} defaultTab="roles" />
}`,...(h=(u=a.parameters)==null?void 0:u.docs)==null?void 0:h.source}}};var v,E,S;n.parameters={...n.parameters,docs:{...(v=n.parameters)==null?void 0:v.docs,source:{originalSource:`{
  name: "KPIs",
  render: () => <EngagementScreen engagement={ENG_KPIS} defaultTab="kpis" />
}`,...(S=(E=n.parameters)==null?void 0:E.docs)==null?void 0:S.source}}};var P,f,b;t.parameters={...t.parameters,docs:{...(P=t.parameters)==null?void 0:P.docs,source:{originalSource:`{
  name: "Side panel — Overview",
  parameters: {
    docs: {
      description: {
        story: PANEL_DOC
      }
    }
  },
  render: () => <PanelHost engagement={ENG_CLOSED} />
}`,...(b=(f=t.parameters)==null?void 0:f.docs)==null?void 0:b.source}}};var w,O,x;s.parameters={...s.parameters,docs:{...(w=s.parameters)==null?void 0:w.docs,source:{originalSource:`{
  name: "Side panel — Roles",
  render: () => <PanelHost engagement={ENG_OPEN} defaultTab="roles" />
}`,...(x=(O=s.parameters)==null?void 0:O.docs)==null?void 0:x.source}}};var I,T,y;o.parameters={...o.parameters,docs:{...(I=o.parameters)==null?void 0:I.docs,source:{originalSource:`{
  name: "Side panel — KPIs",
  render: () => <PanelHost engagement={ENG_KPIS} defaultTab="kpis" />
}`,...(y=(T=o.parameters)==null?void 0:T.docs)==null?void 0:y.source}}};const Ee=["Overview","Roles","KPIs","SidePanelOverview","SidePanelRoles","SidePanelKPIs"];export{n as KPIs,r as Overview,a as Roles,o as SidePanelKPIs,t as SidePanelOverview,s as SidePanelRoles,Ee as __namedExportsOrder,ve as default};
