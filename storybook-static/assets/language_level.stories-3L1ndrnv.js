import{j as e}from"./jsx-runtime-D_zvdyIk.js";import{r as d}from"./index-DhMLlvMY.js";import{L as p,a as R,b as D,l as W,p as G,c as m}from"./language_filter-oGXc3x0T.js";import{B as F}from"./button-CZ01thgQ.js";import{I as O}from"./icon-Do_PrHCp.js";import{T as A}from"./tile-2UbfjZnD.js";import{a as H}from"./dropdown-DiggcNZQ.js";import{e as $}from"./input-iF3T5nYH.js";import"./_commonjsHelpers-CqkleIqs.js";import"./switch-C9ik1qDg.js";import"./index-Dd5QUkq_.js";import"./divider-CKitOyrn.js";import"./pill-BscwqL6M.js";import"./tooltip-CfgRuyaf.js";import"./index-2UU9FgV2.js";import"./index-D7lG0nq1.js";import"./avatar-DzCkQh3P.js";const u=[{name:"Zara Bond",languages:[{language:"English",levels:{general:"C2",reading:"C2",writing:"C1",speaking:"C2"}},{language:"Spanish",levels:{general:"B2",reading:"B2",writing:"B1",speaking:"B2"}},{language:"French",levels:{general:"A2",reading:"B1",writing:"A1",speaking:"A2"}}]},{name:"Daniel Kowalski",languages:[{language:"Polish",native:!0},{language:"English",levels:{general:"C1",speaking:"C1"}},{language:"German",levels:{reading:"B1"}}]},{name:"Amelie Dubois",languages:[{language:"French",native:!0},{language:"English",levels:{general:"B2",reading:"C1",writing:"B2",speaking:"B2"}}]},{name:"Ethan Walsh",languages:[]}],ge={title:"Components/Language Levels",parameters:{docs:{description:{component:"A person's languages as small pills: the general level (“English C1”), “Native” for mother tongues, only the name when no level is recorded, and “up to B1” when only some skills are. Hover: the four levels (Knowledge, Reading, Writing, Speaking; there is no Listening). A language that is part of the active **filter** is highlighted, comes first and shows the level that matters (“English · Speaking B2”); sorting does not highlight. `languageSortItems` builds the sort options from the languages of the people shown: one item per language that opens a second dropdown with Knowledge / Reading / Writing / Speaking proficiency."}}}},r=()=>e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:12,maxWidth:600},children:u.map(n=>e.jsx(A,{tileStyle:"highlight",padding:"content",children:e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:8},children:[e.jsx("strong",{children:n.name}),e.jsx(p,{languages:n.languages})]})},n.name))}),i=()=>e.jsx("div",{style:{display:"flex",flexDirection:"column",gap:12,maxWidth:600},children:u.map(n=>e.jsx(A,{tileStyle:"highlight",padding:"content",children:e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:8},children:[e.jsx("strong",{children:n.name}),e.jsx(p,{languages:n.languages,focus:[{language:"English",skill:"speaking"},{language:"Polish",native:!0}]})]})},n.name))});i.storyName="Highlighted (English speaking, Polish native)";const t=()=>{const[n,s]=d.useState(!0),[c,_]=d.useState("language:English:speaking"),b=W(u.map(a=>a.languages)),l=G(c),z=[...u].sort((a,T)=>m(T.languages,l.language,l.skill)-m(a.languages,l.language,l.skill));return e.jsxs("div",{style:{display:"flex",gap:24,alignItems:"flex-start"},children:[e.jsxs("div",{style:{width:280,position:"relative"},children:[e.jsx($,{inlineLabel:"Sort by",value:`${l.language} · ${l.skill==="general"?"knowledge":l.skill} proficiency`,rightIcon:"sort",onClick:()=>s(a=>!a)}),n&&e.jsx("div",{style:{marginTop:4},children:e.jsx(H,{items:b,selectedId:c,onSelect:a=>{_(a),s(!1)}})})]}),e.jsx("ol",{style:{margin:0},children:z.map(a=>e.jsxs("li",{children:[a.name," ",e.jsx(p,{languages:a.languages})]},a.name))})]})};t.storyName="Sort menu (per language and skill)";const N=["English","Spanish","French","German","Polish","Dutch"],g=()=>{const[n,s]=d.useState([{language:"English",native:!1,levels:{speaking:"B2"}},{language:"Polish",native:!0,levels:{}}]);return e.jsxs("div",{style:{width:760,display:"flex",flexDirection:"column",gap:12},children:[e.jsx(R,{rows:n,onChange:s,languageOptions:N}),e.jsx("div",{children:e.jsxs(F,{kind:"link",size:"regular",onClick:()=>s([...n,D()]),children:[e.jsx(O,{name:"add",size:16}),"Add language"]})})]})};g.storyName="Language filter (inline rows, as in the Filters panel)";const o=()=>{const[n,s]=d.useState([{language:"English",native:!1,levels:{speaking:"B2"}},{language:"Polish",native:!0,levels:{}}]);return e.jsxs("div",{style:{width:264,display:"flex",flexDirection:"column",gap:12},children:[e.jsx(R,{rows:n,onChange:s,languageOptions:N,layout:"stacked"}),e.jsx("div",{children:e.jsxs(F,{kind:"link",size:"regular",onClick:()=>s([...n,D()]),children:[e.jsx(O,{name:"add",size:16}),"Add language"]})})]})};o.storyName="Language filter (stacked, in a 264px sidebar)";r.__docgenInfo={description:"",methods:[],displayName:"Pills"};i.__docgenInfo={description:"",methods:[],displayName:"Highlighted"};t.__docgenInfo={description:"",methods:[],displayName:"SortMenu"};g.__docgenInfo={description:"",methods:[],displayName:"LanguageFilterInline"};o.__docgenInfo={description:"",methods:[],displayName:"LanguageFilterStacked"};var h,v,x;r.parameters={...r.parameters,docs:{...(h=r.parameters)==null?void 0:h.docs,source:{originalSource:`() => <div style={{
  display: "flex",
  flexDirection: "column",
  gap: 12,
  maxWidth: 600
}}>
    {PEOPLE.map(p => <Tile key={p.name} tileStyle="highlight" padding="content"><div style={{
      display: "flex",
      flexDirection: "column",
      gap: 8
    }}><strong>{p.name}</strong><LanguageLevels languages={p.languages} /></div></Tile>)}
  </div>`,...(x=(v=r.parameters)==null?void 0:v.docs)==null?void 0:x.source}}};var f,y,k;i.parameters={...i.parameters,docs:{...(f=i.parameters)==null?void 0:f.docs,source:{originalSource:`() => <div style={{
  display: "flex",
  flexDirection: "column",
  gap: 12,
  maxWidth: 600
}}>
    {PEOPLE.map(p => <Tile key={p.name} tileStyle="highlight" padding="content">
        <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 8
    }}>
          <strong>{p.name}</strong>
          <LanguageLevels languages={p.languages} focus={[{
        language: "English",
        skill: "speaking"
      }, {
        language: "Polish",
        native: true
      }]} />
        </div>
      </Tile>)}
  </div>`,...(k=(y=i.parameters)==null?void 0:y.docs)==null?void 0:k.source}}};var S,w,L;t.parameters={...t.parameters,docs:{...(S=t.parameters)==null?void 0:S.docs,source:{originalSource:`() => {
  const [open, setOpen] = useState(true);
  const [sel, setSel] = useState("language:English:speaking");
  const items = languageSortItems(PEOPLE.map(p => p.languages));
  const parsed = parseLanguageSort(sel);
  const ordered = [...PEOPLE].sort((a, b) => languageSortRank(b.languages, parsed!.language, parsed!.skill) - languageSortRank(a.languages, parsed!.language, parsed!.skill));
  return <div style={{
    display: "flex",
    gap: 24,
    alignItems: "flex-start"
  }}>
      <div style={{
      width: 280,
      position: "relative"
    }}>
        <InputInline inlineLabel="Sort by" value={\`\${parsed!.language} · \${parsed!.skill === "general" ? "knowledge" : parsed!.skill} proficiency\`} rightIcon="sort" onClick={() => setOpen(o => !o)} />
        {open && <div style={{
        marginTop: 4
      }}><DropdownSelection items={items} selectedId={sel} onSelect={id => {
          setSel(id);
          setOpen(false);
        }} /></div>}
      </div>
      <ol style={{
      margin: 0
    }}>{ordered.map(p => <li key={p.name}>{p.name} <LanguageLevels languages={p.languages} /></li>)}</ol>
    </div>;
}`,...(L=(w=t.parameters)==null?void 0:w.docs)==null?void 0:L.source}}};var j,E,I;g.parameters={...g.parameters,docs:{...(j=g.parameters)==null?void 0:j.docs,source:{originalSource:`() => {
  const [rows, setRows] = useState<LanguageFilterRow[]>([{
    language: "English",
    native: false,
    levels: {
      speaking: "B2"
    }
  }, {
    language: "Polish",
    native: true,
    levels: {}
  }]);
  return <div style={{
    width: 760,
    display: "flex",
    flexDirection: "column",
    gap: 12
  }}>
      <LanguageFilter rows={rows} onChange={setRows} languageOptions={LANGS} />
      <div><Button kind="link" size="regular" onClick={() => setRows([...rows, addLanguageRow()])}><Icon name="add" size={16} />Add language</Button></div>
    </div>;
}`,...(I=(E=g.parameters)==null?void 0:E.docs)==null?void 0:I.source}}};var B,P,C;o.parameters={...o.parameters,docs:{...(B=o.parameters)==null?void 0:B.docs,source:{originalSource:`() => {
  const [rows, setRows] = useState<LanguageFilterRow[]>([{
    language: "English",
    native: false,
    levels: {
      speaking: "B2"
    }
  }, {
    language: "Polish",
    native: true,
    levels: {}
  }]);
  return <div style={{
    width: 264,
    display: "flex",
    flexDirection: "column",
    gap: 12
  }}>
      <LanguageFilter rows={rows} onChange={setRows} languageOptions={LANGS} layout="stacked" />
      <div><Button kind="link" size="regular" onClick={() => setRows([...rows, addLanguageRow()])}><Icon name="add" size={16} />Add language</Button></div>
    </div>;
}`,...(C=(P=o.parameters)==null?void 0:P.docs)==null?void 0:C.source}}};const oe=["Pills","Highlighted","SortMenu","LanguageFilterInline","LanguageFilterStacked"];export{i as Highlighted,g as LanguageFilterInline,o as LanguageFilterStacked,r as Pills,t as SortMenu,oe as __namedExportsOrder,ge as default};
