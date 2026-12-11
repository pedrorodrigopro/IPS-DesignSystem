import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as i}from"./index-DhMLlvMY.js";import{R as b}from"./relabel_custom_fields_side_panel-JsblrmHE.js";import{N as h}from"./navbar-CtjUOLH1.js";import{B as S}from"./button-CZ01thgQ.js";import"./_commonjsHelpers-CqkleIqs.js";import"./side_panel-BpkywXw5.js";import"./index-Dd5QUkq_.js";import"./header-CoQXVZSU.js";import"./icon-Do_PrHCp.js";import"./divider-CKitOyrn.js";import"./input-DCZkpid_.js";import"./actions-8j5FeXd4.js";import"./tooltip-CfgRuyaf.js";import"./index-2UU9FgV2.js";import"./index-D7lG0nq1.js";import"./avatar-DzCkQh3P.js";const W={title:"Side Panels/Relabel custom fields",parameters:{layout:"fullscreen",viewport:{defaultViewport:"screen1440"},docs:{description:{component:"Relabel custom fields side panel (CV Exporter, Edit fields > Custom fields, the pencil next to a field's title). Width: 400px. Header (title + the field as subtitle) + close icon button; one block per value of the field with its name in bold and an IPS Input “Display as”. A label that differs from the value shows a restore icon in the Input's label row. Sticky footer: Cancel | Apply; nothing changes until Apply."}}}},g=[{id:"English",label:"English"},{id:"Spanish",label:"Spanish"},{id:"Polish",label:"Polish"}],s=()=>{const[n,l]=i.useState(!0),[a,y]=i.useState({});return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(h,{activeId:"profiles"}),e.jsxs("div",{style:{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12},children:[e.jsx(S,{kind:"primary",size:"regular",onClick:()=>l(!0),children:"Relabel Languages"}),e.jsxs("span",{style:{fontFamily:"var(--font-family)",fontSize:14,color:"var(--palette-blue-0)"},children:["Applied: ",Object.keys(a).length?Object.entries(a).map(([v,x])=>`${v} → ${x}`).join(", "):"none"]})]}),e.jsx(b,{open:n,onClose:()=>l(!1),fieldLabel:"Languages",items:g,labels:a,onApply:y})]})},t=()=>{const[n,l]=i.useState({Polish:"Polix"});return e.jsxs("div",{style:{display:"flex",height:"100vh",background:"var(--palette-neutral-2)"},children:[e.jsx(h,{activeId:"profiles"}),e.jsx(b,{open:!0,onClose:()=>{},fieldLabel:"Languages",items:g,labels:n,onApply:l})]})};s.__docgenInfo={description:"",methods:[],displayName:"Default"};t.__docgenInfo={description:"One value already relabelled: its Input shows the restore icon.",methods:[],displayName:"WithEditedLabel"};var o,r,p;s.parameters={...s.parameters,docs:{...(o=s.parameters)==null?void 0:o.docs,source:{originalSource:`() => {
  const [open, setOpen] = useState(true);
  const [labels, setLabels] = useState<Record<string, string>>({});
  return <div style={{
    display: "flex",
    height: "100vh",
    background: "var(--palette-neutral-2)"
  }}>
      <Navbar activeId="profiles" />
      <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 12
    }}>
        <Button kind="primary" size="regular" onClick={() => setOpen(true)}>Relabel Languages</Button>
        <span style={{
        fontFamily: "var(--font-family)",
        fontSize: 14,
        color: "var(--palette-blue-0)"
      }}>
          Applied: {Object.keys(labels).length ? Object.entries(labels).map(([k, v]) => \`\${k} → \${v}\`).join(", ") : "none"}
        </span>
      </div>
      <RelabelCustomFieldsSidePanel open={open} onClose={() => setOpen(false)} fieldLabel="Languages" items={ITEMS} labels={labels} onApply={setLabels} />
    </div>;
}`,...(p=(r=s.parameters)==null?void 0:r.docs)==null?void 0:p.source}}};var d,c,u,m,f;t.parameters={...t.parameters,docs:{...(d=t.parameters)==null?void 0:d.docs,source:{originalSource:`() => {
  const [labels, setLabels] = useState<Record<string, string>>({
    Polish: "Polix"
  });
  return <div style={{
    display: "flex",
    height: "100vh",
    background: "var(--palette-neutral-2)"
  }}>
      <Navbar activeId="profiles" />
      <RelabelCustomFieldsSidePanel open onClose={() => {}} fieldLabel="Languages" items={ITEMS} labels={labels} onApply={setLabels} />
    </div>;
}`,...(u=(c=t.parameters)==null?void 0:c.docs)==null?void 0:u.source},description:{story:"One value already relabelled: its Input shows the restore icon.",...(f=(m=t.parameters)==null?void 0:m.docs)==null?void 0:f.description}}};const $=["Default","WithEditedLabel"];export{s as Default,t as WithEditedLabel,$ as __namedExportsOrder,W as default};
