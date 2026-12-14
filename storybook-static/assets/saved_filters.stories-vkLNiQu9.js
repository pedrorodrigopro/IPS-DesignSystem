import{j as r}from"./jsx-runtime-D_zvdyIk.js";import{r as v}from"./index-DhMLlvMY.js";import{S as n}from"./saved_filters-DXiFDcdH.js";import"./_commonjsHelpers-CqkleIqs.js";import"./index-Dd5QUkq_.js";import"./icon-Do_PrHCp.js";const G={title:"Molecules/SavedFilters",component:n,parameters:{layout:"padded",docs:{description:{component:"Accordion-driven saved filter pill bar (Figma node 6792:167638). Header shows the count and a chevron toggle. Expanded: wrap row of pills — each with remove + label + share. Collapsed: pills hidden. Border-bottom separates from content below."}}}},u=Array.from({length:10},(e,t)=>({id:String(t+1),label:`Filter ${t+1}`})),i={name:"Expanded — 10 filters (as in Figma)",render:()=>{const[e,t]=v.useState(u);return r.jsx(n,{filters:e,defaultExpanded:!0,onRemove:l=>t(S=>S.filter(x=>x.id!==l)),onShare:l=>alert(`Share filter ${l}`)})}},d={name:"Collapsed",render:()=>r.jsx(n,{filters:u,defaultExpanded:!1})},o={name:"Interactive (add/remove/share)",render:()=>{const[e,t]=v.useState([{id:"1",label:"Q1 2024 - EMEA"},{id:"2",label:"Senior Profiles"},{id:"3",label:"Available Now"},{id:"4",label:"London Office"},{id:"5",label:"Shortlisted"}]),[l,S]=v.useState(!0),x=()=>{const s=String(Date.now());t(a=>[...a,{id:s,label:`Filter ${a.length+1}`}])};return r.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:16},children:[r.jsx(n,{filters:e,expanded:l,onExpandedChange:S,onRemove:s=>t(a=>a.filter(h=>h.id!==s)),onShare:s=>{var a;return alert(`Sharing filter: ${(a=e.find(h=>h.id===s))==null?void 0:a.label}`)}}),r.jsx("button",{style:{alignSelf:"flex-start",padding:"5px 12px",borderRadius:4,border:"1px solid #CFDAF7",background:"#fff",fontFamily:"Mulish, sans-serif",fontSize:12,fontWeight:700,color:"#0C1457",cursor:"pointer"},onClick:x,children:"+ Add filter"}),r.jsxs("p",{style:{fontFamily:"Mulish, sans-serif",fontSize:11,color:"#5C6E9E",margin:0},children:[e.length," filter",e.length!==1?"s":""," · ",l?"expanded":"collapsed"]})]})}},c={name:"Few filters (3)",render:()=>r.jsx(n,{filters:[{id:"a",label:"Q1 2024 - EMEA"},{id:"b",label:"Senior Profiles"},{id:"c",label:"Available Now"}],defaultExpanded:!0,onRemove:e=>alert(`Remove ${e}`),onShare:e=>alert(`Share ${e}`)})},p={name:"Single filter",render:()=>r.jsx(n,{filters:[{id:"x",label:"My Saved Search"}],defaultExpanded:!0,onRemove:()=>{},onShare:()=>{}})},f={name:"Without share button",render:()=>r.jsx(n,{filters:u.slice(0,5),defaultExpanded:!0,onRemove:e=>alert(`Remove ${e}`)})},m={name:"Custom header title",render:()=>r.jsx(n,{filters:u.slice(0,4),title:"Recent searches",defaultExpanded:!0,onRemove:()=>{}})};var F,b,g;i.parameters={...i.parameters,docs:{...(F=i.parameters)==null?void 0:F.docs,source:{originalSource:`{
  name: "Expanded — 10 filters (as in Figma)",
  render: () => {
    const [filters, setFilters] = useState<SavedFilter[]>(tenFilters);
    return <SavedFilters filters={filters} defaultExpanded onRemove={id => setFilters(prev => prev.filter(f => f.id !== id))} onShare={id => alert(\`Share filter \${id}\`)} />;
  }
}`,...(g=(b=i.parameters)==null?void 0:b.docs)==null?void 0:g.source}}};var E,R,C;d.parameters={...d.parameters,docs:{...(E=d.parameters)==null?void 0:E.docs,source:{originalSource:`{
  name: "Collapsed",
  render: () => <SavedFilters filters={tenFilters} defaultExpanded={false} />
}`,...(C=(R=d.parameters)==null?void 0:R.docs)==null?void 0:C.source}}};var y,w,A;o.parameters={...o.parameters,docs:{...(y=o.parameters)==null?void 0:y.docs,source:{originalSource:`{
  name: "Interactive (add/remove/share)",
  render: () => {
    const [filters, setFilters] = useState<SavedFilter[]>([{
      id: "1",
      label: "Q1 2024 - EMEA"
    }, {
      id: "2",
      label: "Senior Profiles"
    }, {
      id: "3",
      label: "Available Now"
    }, {
      id: "4",
      label: "London Office"
    }, {
      id: "5",
      label: "Shortlisted"
    }]);
    const [expanded, setExpanded] = useState(true);
    const addFilter = () => {
      const id = String(Date.now());
      setFilters(prev => [...prev, {
        id,
        label: \`Filter \${prev.length + 1}\`
      }]);
    };
    return <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 16
    }}>
        <SavedFilters filters={filters} expanded={expanded} onExpandedChange={setExpanded} onRemove={id => setFilters(prev => prev.filter(f => f.id !== id))} onShare={id => alert(\`Sharing filter: \${filters.find(f => f.id === id)?.label}\`)} />
        <button style={{
        alignSelf: "flex-start",
        padding: "5px 12px",
        borderRadius: 4,
        border: "1px solid #CFDAF7",
        background: "#fff",
        fontFamily: "Mulish, sans-serif",
        fontSize: 12,
        fontWeight: 700,
        color: "#0C1457",
        cursor: "pointer"
      }} onClick={addFilter}>
          + Add filter
        </button>
        <p style={{
        fontFamily: "Mulish, sans-serif",
        fontSize: 11,
        color: "#5C6E9E",
        margin: 0
      }}>
          {filters.length} filter{filters.length !== 1 ? "s" : ""} · {expanded ? "expanded" : "collapsed"}
        </p>
      </div>;
  }
}`,...(A=(w=o.parameters)==null?void 0:w.docs)==null?void 0:A.source}}};var $,j,M;c.parameters={...c.parameters,docs:{...($=c.parameters)==null?void 0:$.docs,source:{originalSource:`{
  name: "Few filters (3)",
  render: () => <SavedFilters filters={[{
    id: "a",
    label: "Q1 2024 - EMEA"
  }, {
    id: "b",
    label: "Senior Profiles"
  }, {
    id: "c",
    label: "Available Now"
  }]} defaultExpanded onRemove={id => alert(\`Remove \${id}\`)} onShare={id => alert(\`Share \${id}\`)} />
}`,...(M=(j=c.parameters)==null?void 0:j.docs)==null?void 0:M.source}}};var D,N,k;p.parameters={...p.parameters,docs:{...(D=p.parameters)==null?void 0:D.docs,source:{originalSource:`{
  name: "Single filter",
  render: () => <SavedFilters filters={[{
    id: "x",
    label: "My Saved Search"
  }]} defaultExpanded onRemove={() => {}} onShare={() => {}} />
}`,...(k=(N=p.parameters)==null?void 0:N.docs)==null?void 0:k.source}}};var z,I,P;f.parameters={...f.parameters,docs:{...(z=f.parameters)==null?void 0:z.docs,source:{originalSource:'{\n  name: "Without share button",\n  render: () => <SavedFilters filters={tenFilters.slice(0, 5)} defaultExpanded onRemove={id => alert(`Remove ${id}`)} />\n}',...(P=(I=f.parameters)==null?void 0:I.docs)==null?void 0:P.source}}};var Q,W,O;m.parameters={...m.parameters,docs:{...(Q=m.parameters)==null?void 0:Q.docs,source:{originalSource:`{
  name: "Custom header title",
  render: () => <SavedFilters filters={tenFilters.slice(0, 4)} title="Recent searches" defaultExpanded onRemove={() => {}} />
}`,...(O=(W=m.parameters)==null?void 0:W.docs)==null?void 0:O.source}}};const J=["Expanded","Collapsed","Interactive","FewFilters","SingleFilter","NoShare","CustomTitle"];export{d as Collapsed,m as CustomTitle,i as Expanded,c as FewFilters,o as Interactive,f as NoShare,p as SingleFilter,J as __namedExportsOrder,G as default};
